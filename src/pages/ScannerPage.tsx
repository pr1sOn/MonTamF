import ScannerView from '../components/ScannerView/ScannerView'

export default function ScannerPage() {
  // In production, this token comes from your auth context
  const mockToken = 'demo-staff-jwt-token'

  return (
    <div style={{ paddingTop: '70px' }}>
      <ScannerView
        authToken={mockToken}
        preferredLanguage="fr"
        onScanSuccess={(result) => {
          console.log('Scan success:', result)
        }}
        onScanError={(err) => {
          console.error('Scan error:', err)
        }}
      />
    </div>
  )
}
