import React, { useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import '../styles/QRScannerModal.css';

function QRScannerModal({ onScanSuccess, onClose }) {
  const fileInputRef = useRef(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScanning(true);
    setError(null);

    const reader = new Html5Qrcode('qrs-file-reader');
    try {
      const decodedText = await reader.scanFile(file, false);
      onScanSuccess(decodedText);
    } catch {
      setError('Could not read QR code. Please try a clearer photo.');
    } finally {
      setScanning(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="qrs-overlay" onClick={scanning ? undefined : onClose}>
      <div className="qrs-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="qrs-handle" />

        <div className="qrs-header">
          <h2 className="qrs-title">Scan Table QR</h2>
          <button className="qrs-close" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <p className="qrs-subtitle">Point your camera at the QR code on your table</p>

        <div className="qrs-frame-preview">
          <div className="qrs-corner qrs-corner-tl" />
          <div className="qrs-corner qrs-corner-tr" />
          <div className="qrs-corner qrs-corner-bl" />
          <div className="qrs-corner qrs-corner-br" />
          <span className="qrs-frame-icon">🔲</span>
          <div className="qrs-scan-line" />
        </div>

        {/* Off-screen container required by html5-qrcode for file-based decode */}
        <div id="qrs-file-reader" style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }} />

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />

        {error && <p className="qrs-error">{error}</p>}

        <button
          className="qrs-capture-btn"
          onClick={() => fileInputRef.current?.click()}
          disabled={scanning}
        >
          {scanning ? '🔍  Reading QR…' : '📸  Open Camera'}
        </button>

        <p className="qrs-hint">Works on any browser — no HTTPS required</p>
      </div>
    </div>
  );
}

export default QRScannerModal;
