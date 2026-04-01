import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import confetti from 'canvas-confetti';
import styles from './ScannerView.module.css';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface ScanResult {
  valid: boolean;
  card_id?: string;
  customer_name?: string;
  tier?: 'bronze' | 'silver' | 'gold';
  points_before?: number;
  points_after?: number;
  points_awarded?: number;
  message_fr?: string;
  message_ar?: string;
  error?: string;
}

interface ScannerViewProps {
  authToken: string;         // JWT for Authorization header
  onScanSuccess?: (result: ScanResult) => void;
  onScanError?: (err: string) => void;
  preferredLanguage?: 'fr' | 'ar';
}

type ScanState = 'idle' | 'scanning' | 'processing' | 'success' | 'error';

// ─────────────────────────────────────────────────────────────────────────────
// Confetti Burst
// ─────────────────────────────────────────────────────────────────────────────

const fireScanConfetti = (tier: string) => {
  const tierColors: Record<string, string[]> = {
    gold: ['#ffd700', '#ffec6e', '#fff9c4', '#ffa500'],
    silver: ['#c0c0c0', '#e8e8e8', '#7c6fff', '#a0a0ff'],
    bronze: ['#cd7f32', '#e8a870', '#7c6fff', '#00e5ff'],
  };
  const colors = tierColors[tier] ?? tierColors.bronze;

  // First burst — explosion from center
  confetti({
    particleCount: 120,
    spread: 90,
    startVelocity: 35,
    colors,
    origin: { x: 0.5, y: 0.5 },
    gravity: 0.8,
    scalar: 1.1,
    ticks: 200,
  });

  // Second burst — side cannons
  setTimeout(() => {
    confetti({ particleCount: 60, angle: 60, spread: 55, origin: { x: 0 }, colors, startVelocity: 45 });
    confetti({ particleCount: 60, angle: 120, spread: 55, origin: { x: 1 }, colors, startVelocity: 45 });
  }, 150);
};

// ─────────────────────────────────────────────────────────────────────────────
// ScannerView Component
// ─────────────────────────────────────────────────────────────────────────────

const ScannerView: React.FC<ScannerViewProps> = ({
  authToken,
  onScanSuccess,
  onScanError,
  preferredLanguage = 'fr',
}) => {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [scanState, setScanState] = useState<ScanState>('idle');
  const [lastResult, setLastResult] = useState<ScanResult | null>(null);
  const [isStarted, setIsStarted] = useState(false);
  const [flashClass, setFlashClass] = useState('');
  const scannerDivId = 'montam-qr-scanner';

  // ── Start scanner ──────────────────────────────────────────────────────────
  const startScanner = useCallback(async () => {
    if (isStarted) return;

    try {
      const html5QrCode = new Html5Qrcode(scannerDivId);
      scannerRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: 'environment' }, // Rear camera
        {
          fps: 15,
          qrbox: { width: 260, height: 260 },
          aspectRatio: 1.0,
          disableFlip: false,
        },
        onQRCodeScanned,
        () => { } // Quiet failure (qr not in frame)
      );

      setIsStarted(true);
      setScanState('scanning');
    } catch (err) {
      console.error('Camera start error:', err);
      onScanError?.('Impossible d\'accéder à la caméra / لا يمكن الوصول إلى الكاميرا');
    }
  }, [isStarted]);

  // ── Stop scanner ───────────────────────────────────────────────────────────
  const stopScanner = useCallback(async () => {
    if (scannerRef.current && isStarted) {
      await scannerRef.current.stop();
      setIsStarted(false);
      setScanState('idle');
    }
  }, [isStarted]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  // ── QR code decoded ────────────────────────────────────────────────────────
  const onQRCodeScanned = useCallback(async (decodedText: string) => {
    // Pause scanner during processing to prevent double-scan
    if (scanState === 'processing') return;
    setScanState('processing');

    // Pause camera while we process
    if (scannerRef.current) {
      await scannerRef.current.pause(true);
    }

    try {
      const response = await fetch('/api/v1/verify-scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`,
        },
        body: JSON.stringify({ qr_payload: decodedText }),
      });

      const result: ScanResult = await response.json();
      setLastResult(result);

      if (result.valid) {
        setScanState('success');
        setFlashClass(styles.flashSuccess);

        // 🎉 Trigger confetti
        fireScanConfetti(result.tier ?? 'bronze');
        onScanSuccess?.(result);

        // Resume scanner after 2.5 seconds
        setTimeout(async () => {
          setFlashClass('');
          setScanState('scanning');
          await scannerRef.current?.resume();
        }, 2500);
      } else {
        setScanState('error');
        setFlashClass(styles.flashError);
        onScanError?.(result.error ?? 'scan_failed');

        // Auto-resume after 2 seconds
        setTimeout(async () => {
          setFlashClass('');
          setScanState('scanning');
          await scannerRef.current?.resume();
        }, 2000);
      }
    } catch (err) {
      setScanState('error');
      setFlashClass(styles.flashError);
      setTimeout(async () => {
        setFlashClass('');
        setScanState('scanning');
        await scannerRef.current?.resume();
      }, 2000);
    }
  }, [scanState, authToken, onScanSuccess, onScanError]);

  // ── Tier badge ─────────────────────────────────────────────────────────────
  const tierEmoji: Record<string, string> = {
    bronze: '🥉',
    silver: '🥈',
    gold: '🥇',
  };

  const tierLabel: Record<string, Record<string, string>> = {
    bronze: { fr: 'Bronze', ar: 'برونز' },
    silver: { fr: 'Argent', ar: 'فضي' },
    gold: { fr: 'Or', ar: 'ذهبي' },
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div
      className={`${styles.scannerRoot} ${flashClass}`}
      data-theme="dark-glass"
      data-state={scanState}
    >
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.logoMark}>M</div>
        <div>
          <h1 className={styles.title}>Scanner Montam</h1>
          <p className={styles.subtitle}>
            {preferredLanguage === 'ar'
              ? 'امسح رمز QR الخاص بالعميل'
              : 'Scannez la carte du client'}
          </p>
        </div>
        <div className={`${styles.statusDot} ${styles[`statusDot_${scanState}`]}`} />
      </div>

      {/* QR Viewport */}
      <div className={styles.viewportWrapper}>
        <div id={scannerDivId} className={styles.viewport} />

        {/* Corner brackets overlay (decorative) */}
        <div className={styles.cornerTL} />
        <div className={styles.cornerTR} />
        <div className={styles.cornerBL} />
        <div className={styles.cornerBR} />

        {/* Laser scan line */}
        {scanState === 'scanning' && (
          <div className={styles.scanLine} />
        )}

        {/* Processing spinner */}
        {scanState === 'processing' && (
          <div className={styles.processingOverlay}>
            <div className={styles.spinner} />
            <span>{preferredLanguage === 'ar' ? 'جاري التحقق...' : 'Vérification...'}</span>
          </div>
        )}
      </div>

      {/* Result Card */}
      {lastResult && scanState !== 'scanning' && scanState !== 'idle' && (
        <div
          className={`${styles.resultCard} ${lastResult.valid ? styles.resultSuccess : styles.resultError
            }`}
        >
          {lastResult.valid ? (
            <>
              <div className={styles.resultIcon}>
                {tierEmoji[lastResult.tier ?? 'bronze']}
              </div>
              <div className={styles.resultContent}>
                <div className={styles.customerName}>{lastResult.customer_name}</div>
                <div className={styles.tierBadge} data-tier={lastResult.tier}>
                  {tierLabel[lastResult.tier ?? 'bronze']?.[preferredLanguage]}
                </div>
                <div className={styles.pointsDisplay}>
                  <span className={styles.pointsDelta}>+{lastResult.points_awarded}</span>
                  <span className={styles.pointsTotal}>
                    {preferredLanguage === 'ar'
                      ? `${lastResult.points_after} نقطة`
                      : `${lastResult.points_after} pts`}
                  </span>
                </div>
                <p className={styles.resultMessage}>
                  {preferredLanguage === 'ar' ? lastResult.message_ar : lastResult.message_fr}
                </p>
              </div>
            </>
          ) : (
            <div className={styles.resultContent}>
              <div className={styles.resultIcon}>❌</div>
              <p className={styles.resultMessage}>
                {preferredLanguage === 'ar' ? lastResult.message_ar : lastResult.message_fr}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Controls */}
      <div className={styles.controls}>
        {!isStarted ? (
          <button id="btn-start-scanner" className={styles.btnStart} onClick={startScanner}>
            {preferredLanguage === 'ar' ? '📷 بدء المسح' : '📷 Démarrer le scanner'}
          </button>
        ) : (
          <button id="btn-stop-scanner" className={styles.btnStop} onClick={stopScanner}>
            {preferredLanguage === 'ar' ? 'إيقاف' : 'Arrêter'}
          </button>
        )}
      </div>
    </div>
  );
};

export default ScannerView;
