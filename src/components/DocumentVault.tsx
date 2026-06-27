import React, { useState, useRef, useEffect } from 'react';
import { Search, FolderOpen, Upload, Star, Trash2, Edit3, Eye, FileText, Camera, Sliders, CheckCircle, HelpCircle, ArrowRight, Download, Calendar, AlertTriangle, RefreshCw, Award, Clock } from 'lucide-react';
import { DocumentMeta } from '../types';
import { compressBase64Image } from '../utils';
import { jsPDF } from 'jspdf';
import { db } from '../firebase';
import { doc as fsDoc, updateDoc } from 'firebase/firestore';

interface DocumentVaultProps {
  documents: DocumentMeta[];
  onUploadDocument: (doc: Omit<DocumentMeta, 'id' | 'createdAt'>) => void;
  onDeleteDocument: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onUpdateExpiry: (id: string, date: string) => void;
}

export default function DocumentVault({
  documents,
  onUploadDocument,
  onDeleteDocument,
  onToggleFavorite,
  onUpdateExpiry
}: DocumentVaultProps) {
  const [activeSubTab, setActiveSubTab] = useState<'vault' | 'scanner' | 'toolkit' | 'expiry'>('vault');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Inline Expiry edit states
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [tempExpiryDate, setTempExpiryDate] = useState<string>('');

  // New document manual inputs
  const [newDocName, setNewDocName] = useState('');
  const [newDocCategory, setNewDocCategory] = useState<DocumentMeta['category']>('Aadhaar');
  const [newDocExpiry, setNewDocExpiry] = useState('');
  const [uploadStatus, setUploadStatus] = useState('');

  // Real Camera Document Scanner States & Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState('');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  
  // Scanner Workflow States
  const [scanStep, setScanStep] = useState<'idle' | 'capture' | 'crop' | 'enhance' | 'done'>('idle');
  const [scannerFilter, setScannerFilter] = useState<'mono' | 'color' | 'original'>('mono');
  
  // Live image parameters
  const [brightness, setBrightness] = useState(50); // Default neutral midpoint (maps to 100% in CSS)
  const [contrast, setContrast] = useState(50); // Default neutral midpoint (maps to 100% in CSS)
  const [textThreshold, setTextThreshold] = useState(128); // Standard threshold for high-contrast mono
  const [scannedDocName, setScannedDocName] = useState('My_Scanned_Document');
  const [scannedCategory, setScannedCategory] = useState<DocumentMeta['category']>('Certificates');

  // Captured and intermediate cropped image states
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);

  // Manual Crop sliders (percentages from edge, 0-100)
  const [cropLeft, setCropLeft] = useState(5);
  const [cropRight, setCropRight] = useState(5);
  const [cropTop, setCropTop] = useState(5);
  const [cropBottom, setCropBottom] = useState(5);

  // Camera guides and grids
  const [cameraGuide, setCameraGuide] = useState<'A4' | 'Card' | 'Photo'>('A4');
  const [showGrid, setShowGrid] = useState(true);

  // Toolkit States
  const [toolkitTool, setToolkitTool] = useState<'merge' | 'compress' | 'split' | 'img2pdf'>('merge');
  const [toolkitFiles, setToolkitFiles] = useState<string[]>([]);
  const [toolkitProgress, setToolkitProgress] = useState(0);
  const [toolkitDone, setToolkitDone] = useState(false);

  const categoriesList = ['All', 'Aadhaar', 'PAN', 'Passport Photo', 'Signature', 'Certificates', 'Other Documents'];

  // Filtering documents
  const filteredDocs = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || doc.category === selectedCategory || 
      (selectedCategory === 'Other Documents' && doc.category === 'Other');
    return matchesSearch && matchesCategory;
  });

  const favoriteDocs = documents.filter(doc => doc.isFavorite);

  // Manual upload triggers
  const handleManualUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocName) return;

    // Simulate file reader / mock URL
    const mockUrls = {
      Aadhaar: 'https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=400',
      PAN: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=400',
      'Passport Photo': 'https://api.dicebear.com/7.x/adventurer/svg?seed=awdhesh',
      Signature: 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=400',
      Certificates: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=400',
      Other: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=400'
    };

    onUploadDocument({
      userId: 'current',
      name: newDocName,
      category: newDocCategory,
      url: mockUrls[newDocCategory as keyof typeof mockUrls] || mockUrls.Other,
      isFavorite: false,
      expiryDate: newDocExpiry || undefined
    });

    setNewDocName('');
    setNewDocExpiry('');
    setUploadStatus('Document uploaded to Vault successfully!');
    setTimeout(() => setUploadStatus(''), 3000);
  };

  // Real Camera stream controls
  const startCamera = async (mode: 'environment' | 'user' = 'environment') => {
    setCameraError('');
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(e => console.log('Video play catch:', e));
      }
    } catch (err: any) {
      console.error('Camera access error:', err);
      setCameraError(
        'Could not access the physical camera stream. This often happens inside restricted previews, iframe viewers, or when browser permissions are denied.'
      );
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
  };

  // Switch between sub-tabs lifecycle
  useEffect(() => {
    if (activeSubTab === 'scanner') {
      setScanStep('idle');
      setCameraError('');
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [activeSubTab]);

  // Clean stream on unmount
  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraStream]);

  // Launch camera view
  const handleTriggerCapture = () => {
    setScanStep('capture');
    startCamera(facingMode);
  };

  // Toggle front/back facing camera
  const handleToggleCamera = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    if (scanStep === 'capture') {
      startCamera(nextMode);
    }
  };

  // Capture static image from video
  const handleCaptureFrame = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 1280;
      canvas.height = video.videoHeight || 720;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
        setCapturedImage(dataUrl);
        // Default centered crop guides (10% margins)
        setCropLeft(10);
        setCropRight(10);
        setCropTop(10);
        setCropBottom(10);
        setScanStep('crop');
        stopCamera();
      }
    }
  };

  // Fallback: Choose image file from device
  const handleLocalFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        if (event.target?.result) {
          const rawUrl = event.target.result as string;
          const compressed = await compressBase64Image(rawUrl);
          setCapturedImage(compressed);
          // Standard document margins
          setCropLeft(8);
          setCropRight(8);
          setCropTop(8);
          setCropBottom(8);
          setScanStep('crop');
          stopCamera();
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Apply quick presets
  const applyCropPreset = (type: 'full' | 'standard' | 'card' | 'passport') => {
    if (type === 'full') {
      setCropLeft(0); setCropRight(0); setCropTop(0); setCropBottom(0);
    } else if (type === 'standard') {
      setCropLeft(10); setCropRight(10); setCropTop(10); setCropBottom(10);
    } else if (type === 'card') {
      setCropLeft(20); setCropRight(20); setCropTop(25); setCropBottom(25);
    } else if (type === 'passport') {
      setCropLeft(30); setCropRight(30); setCropTop(20); setCropBottom(20);
    }
  };

  // Extract the cropped canvas bounding box
  const processCropResult = () => {
    if (!capturedImage) return;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      
      const leftPx = (cropLeft / 100) * w;
      const rightPx = (cropRight / 100) * w;
      const topPx = (cropTop / 100) * h;
      const bottomPx = (cropBottom / 100) * h;
      
      const cropW = Math.max(20, w - leftPx - rightPx);
      const cropH = Math.max(20, h - topPx - bottomPx);
      
      canvas.width = cropW;
      canvas.height = cropH;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, leftPx, topPx, cropW, cropH, 0, 0, cropW, cropH);
        setCroppedImage(canvas.toDataURL('image/jpeg', 0.95));
        setScanStep('enhance');
      }
    };
    img.src = capturedImage;
  };

  // Real-time canvas processing pipeline for live filtering
  useEffect(() => {
    if (scanStep !== 'enhance' || !croppedImage) return;
    
    const img = new Image();
    img.onload = () => {
      const canvas = previewCanvasRef.current;
      if (!canvas) return;
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Calculate normalized filter parameters
      const bMultiplier = brightness * 2; // neutral midpoint 50 maps to 100%
      const cMultiplier = contrast * 2; // neutral midpoint 50 maps to 100%
      
      if (scannerFilter === 'original') {
        ctx.filter = `brightness(${bMultiplier}%) contrast(${cMultiplier}%)`;
        ctx.drawImage(img, 0, 0);
      } else if (scannerFilter === 'color') {
        ctx.filter = `brightness(${bMultiplier}%) contrast(${cMultiplier}%) saturate(145%)`;
        ctx.drawImage(img, 0, 0);
      } else if (scannerFilter === 'mono') {
        // High contrast document mode
        ctx.filter = `brightness(${bMultiplier}%) contrast(${cMultiplier}%) grayscale(100%)`;
        ctx.drawImage(img, 0, 0);
        
        try {
          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imgData.data;
          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i+1];
            const b = data[i+2];
            const gray = 0.299 * r + 0.587 * g + 0.114 * b;
            
            // Apply binarization threshold
            const final = gray > textThreshold ? 255 : 0;
            data[i] = final;
            data[i+1] = final;
            data[i+2] = final;
          }
          ctx.putImageData(imgData, 0, 0);
        } catch (err) {
          console.error('Grayscale buffer thresholding error:', err);
        }
      }
    };
    img.src = croppedImage;
  }, [scanStep, croppedImage, scannerFilter, brightness, contrast, textThreshold]);

  // Download PDF Document manually
  const downloadScannedPDF = () => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    
    const w = canvas.width;
    const h = canvas.height;
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    
    const doc = new jsPDF({
      orientation: w > h ? 'landscape' : 'portrait',
      unit: 'px',
      format: [w, h]
    });
    
    doc.addImage(dataUrl, 'JPEG', 0, 0, w, h);
    doc.save(`${scannedDocName || 'Scanned_Document'}.pdf`);
  };

  // Download high-resolution JPEG manually
  const downloadScannedJPEG = () => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    
    const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${scannedDocName || 'Scanned_Document'}.jpg`;
    link.click();
  };

  // Compress and save directly into secure cloud vault
  const handleSaveScannerResult = () => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    
    // Compress to 0.55 quality to fit Firestore's 1MB limit safely (~100KB typical)
    const compressedUrl = canvas.toDataURL('image/jpeg', 0.55);
    
    onUploadDocument({
      userId: 'current',
      name: scannedDocName || 'Scanned_Document',
      category: scannedCategory,
      url: compressedUrl,
      isFavorite: false
    });
    
    setScanStep('done');
    setTimeout(() => {
      setScanStep('idle');
      setActiveSubTab('vault');
    }, 2800);
  };

  // Toolkit triggers
  const handleProcessToolkit = () => {
    setToolkitProgress(10);
    const interval = setInterval(() => {
      setToolkitProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setToolkitDone(true);
          return 100;
        }
        return prev + 25;
      });
    }, 400);
  };

  return (
    <div className="pb-24 pt-4 px-4 max-w-4xl mx-auto space-y-6 font-sans">
      
      {/* Sub tabs navigation */}
      <div className="flex bg-white rounded-xl p-1 border border-gray-200 shadow-sm overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('vault')}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition shrink-0 cursor-pointer flex items-center justify-center space-x-1 ${
            activeSubTab === 'vault' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-500 hover:text-blue-900'
          }`}
        >
          <FolderOpen className="w-4 h-4" />
          <span>Document Vault</span>
        </button>

        <button
          onClick={() => setActiveSubTab('scanner')}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition shrink-0 cursor-pointer flex items-center justify-center space-x-1 ${
            activeSubTab === 'scanner' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-500 hover:text-blue-900'
          }`}
        >
          <Camera className="w-4 h-4" />
          <span>Smart Scanner</span>
        </button>

        <button
          onClick={() => setActiveSubTab('toolkit')}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition shrink-0 cursor-pointer flex items-center justify-center space-x-1 ${
            activeSubTab === 'toolkit' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-500 hover:text-blue-900'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>PDF Toolkit</span>
        </button>

        <button
          onClick={() => setActiveSubTab('expiry')}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition shrink-0 cursor-pointer flex items-center justify-center space-x-1 ${
            activeSubTab === 'expiry' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-500 hover:text-blue-900'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Expiry Timeline</span>
        </button>
      </div>

      {/* -----------------------------------------------------------------------
          SUB-TAB: CORE DOCUMENT EXPLORER
          ----------------------------------------------------------------------- */}
      {activeSubTab === 'vault' && (
        <div className="space-y-6">
          
          {/* Quick upload card */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h3 className="text-sm font-extrabold text-blue-950 flex items-center">
              <Upload className="w-4 h-4 text-blue-900 mr-1.5" />
              Upload Document with Metadata
            </h3>

            {uploadStatus && (
              <div className="p-2 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold rounded-lg text-center">
                {uploadStatus}
              </div>
            )}

            <form onSubmit={handleManualUpload} className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-semibold">
              <div>
                <label className="text-gray-500">Document Label Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Aadhaar Card Front"
                  value={newDocName}
                  onChange={(e) => setNewDocName(e.target.value)}
                  className="mt-1 w-full bg-white border border-gray-200 p-2 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="text-gray-500">Document Category</label>
                <select
                  value={newDocCategory}
                  onChange={(e) => setNewDocCategory(e.target.value as any)}
                  className="mt-1 w-full bg-white border border-gray-200 p-2 rounded-lg text-xs"
                >
                  <option value="Aadhaar">Aadhaar</option>
                  <option value="PAN">PAN</option>
                  <option value="Passport Photo">Passport Photo</option>
                  <option value="Signature">Signature</option>
                  <option value="Certificates">Certificates</option>
                  <option value="Other">Other Document</option>
                </select>
              </div>

              <div>
                <label className="text-gray-500">Expiry Date (Optional)</label>
                <input
                  type="date"
                  value={newDocExpiry}
                  onChange={(e) => setNewDocExpiry(e.target.value)}
                  className="mt-1 w-full bg-white border border-gray-200 p-2 rounded-lg text-xs font-medium"
                />
              </div>

              <button
                type="submit"
                className="col-span-1 sm:col-span-3 py-2 px-4 bg-blue-900 hover:bg-blue-950 text-white font-extrabold rounded-xl text-xs cursor-pointer shadow transition mt-2 text-center"
              >
                Upload & Secure Document
              </button>
            </form>
          </div>

          {/* Favorites documents quick access */}
          {favoriteDocs.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-gray-950 flex items-center">
                <Star className="w-4 h-4 text-yellow-500 mr-1 fill-current" /> Starred Documents (Quick Access)
              </h4>
              <div className="flex flex-wrap gap-2">
                {favoriteDocs.map(doc => (
                  <div
                    key={doc.id}
                    className="inline-flex items-center bg-yellow-50 border border-yellow-200 text-yellow-950 text-xs px-3 py-1.5 rounded-xl font-semibold space-x-2 shadow-sm"
                  >
                    <Star className="w-3.5 h-3.5 text-yellow-600 fill-current" />
                    <span>{doc.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Search, Filter & Explorer List */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search in Vault..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-gray-200 py-2 pl-9 pr-4 rounded-xl text-xs focus:outline-none focus:border-blue-900 shadow-sm font-semibold"
                />
              </div>

              <div className="flex gap-1.5 overflow-x-auto pb-1 max-w-sm">
                {categoriesList.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`py-1.5 px-3 text-xs font-bold rounded-full transition whitespace-nowrap cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-blue-900 text-white shadow-sm'
                        : 'bg-white border border-gray-200 text-gray-500 hover:bg-gray-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Document list render */}
            <div className="space-y-3">
              {filteredDocs.length > 0 ? (
                filteredDocs.map(doc => {
                  const isExpiring = doc.expiryDate && new Date(doc.expiryDate).getTime() < (new Date().getTime() + 30*24*60*60*1000);
                  return (
                    <div
                      key={doc.id}
                      className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-blue-900 transition"
                    >
                      <div className="flex items-center space-x-3.5">
                        <div className="p-3 bg-blue-50 text-[#1E3A8A] rounded-xl">
                          <FileText className="w-6 h-6" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-sm font-extrabold text-gray-900">{doc.name}</h4>
                          <div className="flex flex-wrap items-center gap-2 text-[10px] text-gray-500 font-semibold">
                            <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-700">{doc.category}</span>
                            
                            {/* Document Status Badge */}
                            {doc.status === 'Verified' ? (
                              <span className="inline-flex items-center text-[9px] text-emerald-900 font-extrabold bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-full shadow-sm">
                                <Award className="w-3 h-3 mr-1 text-emerald-700 fill-current" /> Verified
                              </span>
                            ) : (
                              <span className="inline-flex items-center text-[9px] text-green-700 font-extrabold bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                                <CheckCircle className="w-3 h-3 mr-1 text-green-600" /> Uploaded
                              </span>
                            )}

                            {doc.expiryDate && (
                              <span className={`flex items-center ${isExpiring ? 'text-amber-600 font-extrabold bg-amber-50 px-2 py-0.5 rounded' : ''}`}>
                                <Calendar className="w-3 h-3 mr-1" />
                                Expires: {doc.expiryDate}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Document Item Actions */}
                      <div className="flex items-center space-x-2 self-end sm:self-center">
                        {/* Verify/Unverify Toggle Simulation Button */}
                        <button
                          onClick={async () => {
                            try {
                              const nextStatus = doc.status === 'Verified' ? 'Uploaded' : 'Verified';
                              await updateDoc(fsDoc(db, 'documents', doc.id), {
                                status: nextStatus,
                                verifiedAt: nextStatus === 'Verified' ? new Date().toISOString() : null
                              });
                            } catch (err) {
                              console.error('Error toggling verification status:', err);
                            }
                          }}
                          title={doc.status === 'Verified' ? "Mark as Uploaded" : "Mark as Verified"}
                          className={`p-1.5 rounded-lg border text-[10px] font-black flex items-center space-x-1 cursor-pointer transition ${
                            doc.status === 'Verified'
                              ? 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-700'
                              : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-700'
                          }`}
                        >
                          {doc.status === 'Verified' ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin-slow text-amber-600" />
                              <span className="hidden md:inline">Unverify</span>
                            </>
                          ) : (
                            <>
                              <Award className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="hidden md:inline">Verify</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => onToggleFavorite(doc.id)}
                          className="p-1.5 bg-gray-50 hover:bg-yellow-50 rounded-lg text-gray-400 hover:text-yellow-600 cursor-pointer border border-transparent hover:border-yellow-200"
                        >
                          <Star className={`w-4 h-4 ${doc.isFavorite ? 'text-yellow-500 fill-current' : ''}`} />
                        </button>
                        
                        <a
                          href={doc.url}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 bg-gray-50 hover:bg-blue-50 rounded-lg text-[#1E3A8A] cursor-pointer border border-transparent hover:border-blue-200"
                        >
                          <Eye className="w-4 h-4" />
                        </a>

                        <button
                          onClick={() => onDeleteDocument(doc.id)}
                          className="p-1.5 bg-gray-50 hover:bg-red-50 rounded-lg text-red-600 cursor-pointer border border-transparent hover:border-red-200"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="bg-white p-12 text-center rounded-2xl border border-gray-100 shadow-sm space-y-3">
                  <FolderOpen className="w-12 h-12 text-gray-300 mx-auto" />
                  <p className="text-xs text-gray-500 font-bold">No documents found matching this search or category.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* -----------------------------------------------------------------------
          SUB-TAB: SMART DOCUMENT SCANNER
          ----------------------------------------------------------------------- */}
      {activeSubTab === 'scanner' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3">
            <h3 className="text-sm font-extrabold text-blue-950 flex items-center">
              <Camera className="w-5 h-5 text-blue-900 mr-2" />
              Smart Camera Document Scanner
            </h3>
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Device Camera Active</span>
          </div>

          {/* STEP 1: IDLE / INSTRUCTIONS */}
          {scanStep === 'idle' && (
            <div className="space-y-6">
              <div className="p-8 border-2 border-dashed border-gray-200 rounded-2xl text-center space-y-5 bg-slate-50/50">
                <div className="p-4 bg-blue-50 text-blue-900 rounded-full w-16 h-16 flex items-center justify-center mx-auto shadow-sm">
                  <Camera className="w-8 h-8 animate-pulse" />
                </div>
                <div className="max-w-md mx-auto space-y-2 text-xs">
                  <p className="font-extrabold text-sm text-gray-950">Intelligent Real-Time PDF Scanner</p>
                  <p className="text-gray-500 leading-relaxed font-medium">
                    Align your official documents, identity credentials, or certificates in flat view. The scanner uses real-time canvas binarization filters to output pixel-perfect black-and-white readable files.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row justify-center items-center gap-3">
                  <button
                    onClick={handleTriggerCapture}
                    className="w-full sm:w-auto py-2.5 px-6 bg-blue-900 text-white text-xs font-extrabold rounded-xl shadow cursor-pointer hover:bg-blue-950 transition-all duration-150 inline-flex items-center justify-center space-x-1.5"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Open Camera View</span>
                  </button>
                  <label className="w-full sm:w-auto py-2.5 px-6 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 text-xs font-extrabold rounded-xl shadow-sm cursor-pointer inline-flex items-center justify-center space-x-1.5">
                    <Upload className="w-4 h-4" />
                    <span>Upload a Photo File</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLocalFileSelect}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Tips cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-semibold text-gray-700">
                <div className="p-3.5 bg-gray-50 border border-gray-100 rounded-xl space-y-1">
                  <span className="text-blue-900 font-extrabold">1. High Contrast</span>
                  <p className="text-[10px] text-gray-500 font-medium">Place your document on a dark, non-reflective background surface.</p>
                </div>
                <div className="p-3.5 bg-gray-50 border border-gray-100 rounded-xl space-y-1">
                  <span className="text-blue-900 font-extrabold">2. Parallel View</span>
                  <p className="text-[10px] text-gray-500 font-medium">Hold the camera parallel directly over the document to prevent perspective distortion.</p>
                </div>
                <div className="p-3.5 bg-gray-50 border border-gray-100 rounded-xl space-y-1">
                  <span className="text-blue-900 font-extrabold">3. Grayscale Filter</span>
                  <p className="text-[10px] text-gray-500 font-medium">Select Grayscale filter in adjustments to erase grey lighting shadows.</p>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: CAMERA CAPTURING VIEW */}
          {scanStep === 'capture' && (
            <div className="space-y-4">
              {cameraError ? (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-4">
                  <div className="flex items-start space-x-3 text-amber-900">
                    <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
                    <div className="text-xs space-y-1">
                      <p className="font-extrabold">Camera Access Restricted or Unavailable</p>
                      <p className="text-[11px] leading-relaxed font-medium">
                        {cameraError}
                      </p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-amber-200 flex flex-col sm:flex-row gap-3">
                    <label className="flex-1 py-2 px-4 bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs rounded-xl text-center cursor-pointer flex items-center justify-center space-x-1">
                      <Upload className="w-4 h-4" />
                      <span>Upload Local Photo Document</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLocalFileSelect}
                        className="hidden"
                      />
                    </label>
                    <button
                      onClick={() => setScanStep('idle')}
                      className="py-2 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-extrabold rounded-xl"
                    >
                      Cancel & Go Back
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Aspect guide instructions */}
                  <div className="flex flex-wrap justify-between items-center text-xs font-bold text-gray-700 gap-2">
                    <span className="flex items-center space-x-1 text-blue-900">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Live Video Active ({facingMode === 'environment' ? 'Rear Camera' : 'Selfie Camera'})</span>
                    </span>
                    <div className="flex items-center space-x-1.5">
                      <button
                        onClick={() => setShowGrid(!showGrid)}
                        className={`px-2.5 py-1 rounded text-[10px] ${showGrid ? 'bg-blue-50 text-blue-900' : 'bg-gray-100 text-gray-500'}`}
                      >
                        Grid: {showGrid ? 'ON' : 'OFF'}
                      </button>
                      <button
                        onClick={handleToggleCamera}
                        className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 rounded text-[10px] flex items-center space-x-1 text-gray-700"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Flip Cam</span>
                      </button>
                    </div>
                  </div>

                  {/* Viewfinder Container */}
                  <div className="relative bg-black rounded-2xl overflow-hidden aspect-video max-h-[380px] flex items-center justify-center shadow-lg border-2 border-blue-900/10">
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      className="w-full h-full object-cover transform"
                      style={{ transform: facingMode === 'user' ? 'scaleX(-1)' : 'none' }}
                    />

                    {/* Sweeping Laser Animation */}
                    <div className="absolute inset-x-0 h-0.5 bg-emerald-500 shadow-[0_0_8px_#10b981] animate-[pulse_1.5s_infinite] pointer-events-none top-1/3"></div>

                    {/* Dotted Grid Overlay */}
                    {showGrid && (
                      <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none">
                        <div className="border-r border-b border-white/10"></div>
                        <div className="border-r border-b border-white/10"></div>
                        <div className="border-b border-white/10"></div>
                        <div className="border-r border-b border-white/10"></div>
                        <div className="border-r border-b border-white/10"></div>
                        <div className="border-b border-white/10"></div>
                      </div>
                    )}

                    {/* Document Guide Box Overlay */}
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                      <div className={`border-2 border-dashed rounded-lg transition-all duration-200 flex items-center justify-center ${
                        cameraGuide === 'A4' ? 'w-1/2 h-[80%] border-emerald-400' :
                        cameraGuide === 'Card' ? 'w-[75%] h-[45%] border-blue-400' : 'w-[55%] h-[55%] border-yellow-400'
                      }`}>
                        <span className="text-[9px] font-black text-white bg-black/60 px-2 py-0.5 rounded-full backdrop-blur-sm">
                          ALIGN {cameraGuide} DOCUMENT
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Guide Selection Picker */}
                  <div className="flex justify-center items-center space-x-2">
                    <span className="text-[10px] text-gray-500 font-bold">Guide Boundary:</span>
                    {(['A4', 'Card', 'Photo'] as const).map(guide => (
                      <button
                        key={guide}
                        onClick={() => setCameraGuide(guide)}
                        className={`py-1 px-3 text-[10px] font-extrabold rounded-lg border transition ${
                          cameraGuide === guide ? 'bg-blue-50 border-blue-900 text-blue-950' : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {guide === 'A4' ? 'Standard Page (A4)' : guide === 'Card' ? 'Identity ID Card' : 'Passport Photo'}
                      </button>
                    ))}
                  </div>

                  {/* Actions for capturing */}
                  <div className="flex gap-2.5 pt-2">
                    <button
                      onClick={() => { stopCamera(); setScanStep('idle'); }}
                      className="py-2.5 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl cursor-pointer"
                    >
                      Back to Start
                    </button>
                    <button
                      onClick={handleCaptureFrame}
                      className="flex-1 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold rounded-xl flex items-center justify-center space-x-1.5 cursor-pointer shadow-md transition-all duration-150"
                    >
                      <Camera className="w-4.5 h-4.5 animate-bounce" />
                      <span>Take High-Res Snap</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: CROP ADJUSTMENTS MODE */}
          {scanStep === 'crop' && (
            <div className="space-y-5">
              <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl text-xs text-blue-950 font-bold flex flex-col sm:flex-row justify-between items-center gap-2">
                <span>Configure Document Borders & Rotation Margins</span>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => applyCropPreset('full')}
                    className="py-0.5 px-2 bg-white border border-gray-200 text-[9px] rounded text-gray-700"
                  >
                    Full Image
                  </button>
                  <button
                    onClick={() => applyCropPreset('standard')}
                    className="py-0.5 px-2 bg-white border border-gray-200 text-[9px] rounded text-gray-700"
                  >
                    Standard (A4)
                  </button>
                  <button
                    onClick={() => applyCropPreset('card')}
                    className="py-0.5 px-2 bg-white border border-gray-200 text-[9px] rounded text-gray-700"
                  >
                    ID Card
                  </button>
                  <button
                    onClick={() => applyCropPreset('passport')}
                    className="py-0.5 px-2 bg-white border border-gray-200 text-[9px] rounded text-gray-700"
                  >
                    Passport Photo
                  </button>
                </div>
              </div>

              {/* Dynamic Crop Frame Overlay Render */}
              <div className="relative border border-gray-200 rounded-2xl overflow-hidden max-h-[350px] bg-slate-950 flex items-center justify-center shadow-inner">
                <img
                  src={capturedImage || ''}
                  alt="Captured Original Frame"
                  className="max-h-[350px] object-contain opacity-90 select-none"
                />

                {/* Simulated Bounding Shading box */}
                <div className="absolute inset-0 pointer-events-none" style={{
                  boxShadow: `inset ${cropLeft}% ${cropTop}% 0 0 rgba(0,0,0,0.65), inset -${cropRight}% -${cropBottom}% 0 0 rgba(0,0,0,0.65)`
                }}>
                  {/* Frame highlight boundary */}
                  <div className="absolute border-2 border-dashed border-emerald-500 transition-all duration-75" style={{
                    left: `${cropLeft}%`,
                    right: `${cropRight}%`,
                    top: `${cropTop}%`,
                    bottom: `${cropBottom}%`
                  }}>
                    <div className="absolute top-1.5 left-1.5 text-[9px] bg-emerald-600 text-white font-black px-1.5 py-0.5 rounded shadow">
                      CROP CONTAINER BOUNDS
                    </div>
                  </div>
                </div>
              </div>

              {/* Borders adjustment sliders */}
              <div className="bg-slate-50 p-4 rounded-xl space-y-3.5 border border-slate-100">
                <span className="text-[11px] font-extrabold text-blue-950 block">Fine-Tune Margins (Borders %):</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-[10px] font-bold text-gray-500">
                  <div>
                    <label>Left Crop ({cropLeft}%)</label>
                    <input
                      type="range"
                      min="0"
                      max="45"
                      value={cropLeft}
                      onChange={(e) => setCropLeft(parseInt(e.target.value))}
                      className="w-full accent-blue-900 mt-1"
                    />
                  </div>
                  <div>
                    <label>Right Crop ({cropRight}%)</label>
                    <input
                      type="range"
                      min="0"
                      max="45"
                      value={cropRight}
                      onChange={(e) => setCropRight(parseInt(e.target.value))}
                      className="w-full accent-blue-900 mt-1"
                    />
                  </div>
                  <div>
                    <label>Top Crop ({cropTop}%)</label>
                    <input
                      type="range"
                      min="0"
                      max="45"
                      value={cropTop}
                      onChange={(e) => setCropTop(parseInt(e.target.value))}
                      className="w-full accent-blue-900 mt-1"
                    />
                  </div>
                  <div>
                    <label>Bottom Crop ({cropBottom}%)</label>
                    <input
                      type="range"
                      min="0"
                      max="45"
                      value={cropBottom}
                      onChange={(e) => setCropBottom(parseInt(e.target.value))}
                      className="w-full accent-blue-900 mt-1"
                    />
                  </div>
                </div>
              </div>

              {/* Navigation controls */}
              <div className="flex gap-2.5 pt-2">
                <button
                  onClick={() => { setScanStep('idle'); startCamera(facingMode); setScanStep('capture'); }}
                  className="py-2.5 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Retake Picture
                </button>
                <button
                  onClick={processCropResult}
                  className="flex-1 py-2.5 px-4 bg-blue-900 hover:bg-blue-950 text-white text-xs font-extrabold rounded-xl flex items-center justify-center space-x-1.5 cursor-pointer shadow transition"
                >
                  <span>Crop & Apply Enhancements</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: ENHANCE MODE AND REAL-TIME FILTERS */}
          {scanStep === 'enhance' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Left col: Live canvas feedback */}
                <div className="space-y-2 text-center">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Live Scanned Preview Buffer</span>
                  <div className="border border-gray-200 rounded-2xl p-2 bg-slate-900 flex justify-center items-center shadow-lg">
                    <canvas
                      ref={previewCanvasRef}
                      className="max-w-full max-h-[300px] object-contain rounded-lg bg-white"
                    />
                  </div>
                  <p className="text-[10px] text-gray-400 font-medium">Auto-binarized preview reflects real-time changes.</p>
                </div>

                {/* Right col: Adjusters form panel */}
                <div className="space-y-4">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3.5 text-xs font-semibold">
                    <div>
                      <label className="text-gray-500 block mb-1">Document File Name</label>
                      <input
                        type="text"
                        value={scannedDocName}
                        onChange={(e) => setScannedDocName(e.target.value)}
                        className="w-full bg-white border border-gray-200 p-2 rounded-lg text-xs font-extrabold focus:outline-none focus:border-blue-900"
                        placeholder="e.g. Identity_Scan_Awdhesh"
                      />
                    </div>

                    <div>
                      <label className="text-gray-500 block mb-1">Vault Folder Category</label>
                      <select
                        value={scannedCategory}
                        onChange={(e) => setScannedCategory(e.target.value as any)}
                        className="w-full bg-white border border-gray-200 p-2 rounded-lg text-xs focus:outline-none focus:border-blue-900"
                      >
                        <option value="Aadhaar">Aadhaar (ID Card)</option>
                        <option value="PAN">PAN (Tax Card)</option>
                        <option value="Passport Photo">Passport Photo</option>
                        <option value="Signature">Signature File</option>
                        <option value="Certificates">Certificates / Marksheet</option>
                        <option value="Other">Other Miscellaneous</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-gray-500 block mb-1.5">Scanner Enhancement Filter</label>
                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          type="button"
                          onClick={() => setScannerFilter('mono')}
                          className={`py-1.5 px-1 text-[10px] font-extrabold rounded-lg border transition ${
                            scannerFilter === 'mono' ? 'bg-blue-900 text-white border-blue-900' : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          Grayscale Mono
                        </button>
                        <button
                          type="button"
                          onClick={() => setScannerFilter('color')}
                          className={`py-1.5 px-1 text-[10px] font-extrabold rounded-lg border transition ${
                            scannerFilter === 'color' ? 'bg-blue-900 text-white border-blue-900' : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          Magic Color
                        </button>
                        <button
                          type="button"
                          onClick={() => setScannerFilter('original')}
                          className={`py-1.5 px-1 text-[10px] font-extrabold rounded-lg border transition ${
                            scannerFilter === 'original' ? 'bg-blue-900 text-white border-blue-900' : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          Original Copy
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Range Sliders adjusters */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3.5 text-xs font-semibold">
                    <span className="text-[11px] font-extrabold text-blue-950 flex items-center">
                      <Sliders className="w-3.5 h-3.5 mr-1.5 text-blue-900" />
                      Image Fine Tuning Engine
                    </span>

                    {scannerFilter === 'mono' && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] text-gray-500">
                          <span>Grayscale Binarization Threshold</span>
                          <span className="font-extrabold">{textThreshold}</span>
                        </div>
                        <input
                          type="range"
                          min="30"
                          max="220"
                          value={textThreshold}
                          onChange={(e) => setTextThreshold(parseInt(e.target.value))}
                          className="w-full accent-blue-900 mt-1"
                        />
                      </div>
                    )}

                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-gray-500">
                        <span>Brightness Exposure</span>
                        <span className="font-extrabold">{brightness}%</span>
                      </div>
                      <input
                        type="range"
                        min="10"
                        max="90"
                        value={brightness}
                        onChange={(e) => setBrightness(parseInt(e.target.value))}
                        className="w-full accent-blue-900 mt-1"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-gray-500">
                        <span>Contrast Detail</span>
                        <span className="font-extrabold">{contrast}%</span>
                      </div>
                      <input
                        type="range"
                        min="10"
                        max="90"
                        value={contrast}
                        onChange={(e) => setContrast(parseInt(e.target.value))}
                        className="w-full accent-blue-900 mt-1"
                      />
                    </div>
                  </div>
                </div>

              </div>

              {/* Convert action controls */}
              <div className="flex flex-col sm:flex-row gap-2.5 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setScanStep('crop')}
                  className="py-2.5 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl cursor-pointer text-center"
                >
                  Adjust Crop Area
                </button>
                <button
                  type="button"
                  onClick={handleSaveScannerResult}
                  className="flex-1 py-2.5 px-4 bg-blue-900 hover:bg-blue-950 text-white text-xs font-extrabold rounded-xl flex items-center justify-center space-x-1.5 cursor-pointer shadow-md transition"
                >
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>Convert to PDF & Save in Secure Vault</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: FINAL PROCESSING SUCCESS STATUS */}
          {scanStep === 'done' && (
            <div className="p-8 text-center space-y-6 max-w-md mx-auto">
              <div className="p-4 bg-emerald-50 text-emerald-600 rounded-full w-20 h-20 flex items-center justify-center mx-auto shadow-sm animate-bounce">
                <CheckCircle className="w-10 h-10" />
              </div>
              <div className="space-y-2">
                <p className="text-sm font-extrabold text-gray-950">Document Scanned & Processed!</p>
                <p className="text-xs text-gray-500 leading-relaxed font-medium">
                  The clean high-contrast document file has been generated and successfully uploaded into your Document Vault folder.
                </p>
              </div>

              {/* Direct download formats triggers */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
                <span className="text-[11px] font-extrabold text-blue-950 block">Direct Device Download Formats:</span>
                <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                  <button
                    onClick={downloadScannedPDF}
                    className="py-2 px-3 bg-blue-900 hover:bg-blue-950 text-white rounded-xl flex items-center justify-center space-x-1 shadow-sm transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PDF</span>
                  </button>
                  <button
                    onClick={downloadScannedJPEG}
                    className="py-2 px-3 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-xl flex items-center justify-center space-x-1 transition"
                  >
                    <Download className="w-3.5 h-3.5 text-blue-900" />
                    <span>Download JPG</span>
                  </button>
                </div>
              </div>

              <button
                onClick={() => { setScanStep('idle'); setActiveSubTab('vault'); }}
                className="py-2 px-6 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-extrabold rounded-xl"
              >
                Close Scanner View
              </button>
            </div>
          )}

        </div>
      )}

      {/* -----------------------------------------------------------------------
          SUB-TAB: PDF TOOLKIT
          ----------------------------------------------------------------------- */}
      {activeSubTab === 'toolkit' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3">
            <h3 className="text-sm font-extrabold text-blue-950 flex items-center">
              <FileText className="w-5 h-5 text-blue-900 mr-2" /> PDF Toolkit Utilities
            </h3>
            <span className="text-[10px] font-bold text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded-full">Optimize</span>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center">
            {['merge', 'compress', 'split', 'img2pdf'].map((tool) => (
              <button
                key={tool}
                onClick={() => { setToolkitTool(tool as any); setToolkitDone(false); setToolkitProgress(0); }}
                className={`py-2 px-1 text-[10px] font-extrabold rounded-xl border transition cursor-pointer ${
                  toolkitTool === tool
                    ? 'bg-blue-50 border-blue-900 text-blue-950 shadow-sm'
                    : 'bg-white border-gray-200 text-gray-500'
                }`}
              >
                {tool === 'merge' ? 'Merge PDF' :
                 tool === 'compress' ? 'Compress PDF' :
                 tool === 'split' ? 'Split PDF' : 'Image to PDF'}
              </button>
            ))}
          </div>

          <div className="p-8 border-2 border-dashed border-gray-200 rounded-2xl text-center space-y-4">
            <FolderOpen className="w-10 h-10 text-gray-400 mx-auto" />
            <div className="space-y-1 text-xs font-semibold">
              <p className="text-gray-950">Drag & Drop files or select from Vault</p>
              <p className="text-gray-400 font-medium">Select PDF files from your device to perform {toolkitTool} operation.</p>
            </div>
            
            <button
              onClick={handleProcessToolkit}
              className="py-2 px-5 bg-blue-900 text-white text-xs font-extrabold rounded-xl cursor-pointer hover:bg-blue-950 inline-flex items-center space-x-1.5"
            >
              <span>Execute {toolkitTool.toUpperCase()} Operation</span>
            </button>
          </div>

          {toolkitProgress > 0 && !toolkitDone && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-blue-950">
                <span>Optimizing and compressing file buffers...</span>
                <span>{toolkitProgress}%</span>
              </div>
              <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                <div className="bg-yellow-400 h-2" style={{ width: `${toolkitProgress}%` }}></div>
              </div>
            </div>
          )}

          {toolkitDone && (
            <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl space-y-3 text-xs text-emerald-950 font-semibold text-center">
              <CheckCircle className="w-10 h-10 text-emerald-600 mx-auto" />
              <div>
                <p className="font-extrabold">PDF Operation Complete!</p>
                <p className="text-[10px] text-gray-500 mt-0.5">Your files have been successfully compiled and prepared.</p>
              </div>
              <button
                onClick={() => { alert('Downloading compiled output PDF'); setToolkitDone(false); setToolkitProgress(0); }}
                className="py-1.5 px-4 bg-blue-900 text-white rounded-lg hover:bg-blue-950 font-bold"
              >
                Download PDF Tool File
              </button>
            </div>
          )}

        </div>
      )}

      {/* -----------------------------------------------------------------------
          SUB-TAB: EXPIRY TIMELINE
          ----------------------------------------------------------------------- */}
      {activeSubTab === 'expiry' && (() => {
        // Helper to calculate days remaining
        const getDaysRemaining = (expiryDateStr: string) => {
          const expiry = new Date(expiryDateStr);
          const current = new Date();
          expiry.setHours(0, 0, 0, 0);
          current.setHours(0, 0, 0, 0);
          const diffTime = expiry.getTime() - current.getTime();
          return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        };

        const expiredDocs = documents.filter(doc => doc.expiryDate && getDaysRemaining(doc.expiryDate) < 0);
        const criticalDocs = documents.filter(doc => doc.expiryDate && getDaysRemaining(doc.expiryDate) >= 0 && getDaysRemaining(doc.expiryDate) <= 30);
        const warningDocs = documents.filter(doc => doc.expiryDate && getDaysRemaining(doc.expiryDate) > 30 && getDaysRemaining(doc.expiryDate) <= 60);
        const advisoryDocs = documents.filter(doc => doc.expiryDate && getDaysRemaining(doc.expiryDate) > 60 && getDaysRemaining(doc.expiryDate) <= 90);
        const safeDocs = documents.filter(doc => doc.expiryDate && getDaysRemaining(doc.expiryDate) > 90);
        const lifetimeDocs = documents.filter(doc => !doc.expiryDate);

        return (
          <div className="space-y-6">
            {/* Header Info Banner */}
            <div className="bg-gradient-to-r from-blue-900 to-indigo-950 text-white p-5 rounded-2xl shadow-sm space-y-2">
              <div className="flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-yellow-400" />
                <h3 className="text-sm font-black text-white">Smart Document Expiry Tracker</h3>
              </div>
              <p className="text-xs text-blue-100 font-medium leading-relaxed">
                Automated color-coded timeline monitoring for your critical identity files. Ensure your verification credentials remain fully active to avoid interruption during citizen state-service applications.
              </p>
            </div>

            {/* Quick Stats overview cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-red-50 border border-red-100 p-4 rounded-xl text-center space-y-1">
                <span className="text-[10px] font-black text-red-900 block uppercase">Critical (0-30 Days)</span>
                <span className="text-2xl font-black text-red-700 block">
                  {criticalDocs.length}
                </span>
                <span className="text-[10px] text-red-600 font-bold">Needs Action Now</span>
              </div>

              <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl text-center space-y-1">
                <span className="text-[10px] font-black text-amber-900 block uppercase">Warning (31-60 Days)</span>
                <span className="text-2xl font-black text-amber-700 block">
                  {warningDocs.length}
                </span>
                <span className="text-[10px] text-amber-600 font-bold">Upcoming Renewal</span>
              </div>

              <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl text-center space-y-1">
                <span className="text-[10px] font-black text-blue-900 block uppercase">Advisory (61-90 Days)</span>
                <span className="text-2xl font-black text-blue-700 block">
                  {advisoryDocs.length}
                </span>
                <span className="text-[10px] text-blue-600 font-bold">Safe for Now</span>
              </div>

              <div className="bg-red-100 border border-red-200 p-4 rounded-xl text-center space-y-1">
                <span className="text-[10px] font-black text-red-950 block uppercase">Already Expired</span>
                <span className="text-2xl font-black text-red-800 block">
                  {expiredDocs.length}
                </span>
                <span className="text-[10px] text-red-700 font-bold">Requires Attention</span>
              </div>
            </div>

            {/* Vertical Timeline Panels */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
              <h4 className="text-xs font-black text-blue-950 uppercase tracking-wider">Expiry Schedule Timeline</h4>
              
              <div className="relative border-l-2 border-gray-100 pl-6 ml-3 space-y-8">
                
                {/* Expired Node */}
                {expiredDocs.length > 0 && (
                  <div className="relative">
                    {/* Timeline dot */}
                    <div className="absolute -left-[31px] top-1 bg-red-600 border-4 border-white rounded-full w-4.5 h-4.5 shadow-sm" />
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-black text-red-800 bg-red-50 px-2 py-0.5 rounded border border-red-100">Expired Documents ({expiredDocs.length})</span>
                      </div>
                      
                      <div className="space-y-2">
                        {expiredDocs.map(doc => (
                          <div key={doc.id} className="bg-red-50/40 p-3 rounded-xl border border-red-100 flex justify-between items-center text-xs">
                            <div className="space-y-1">
                              <p className="font-bold text-red-950">{doc.name}</p>
                              <p className="text-[10px] text-red-700 font-semibold">Expired on {doc.expiryDate} ({Math.abs(getDaysRemaining(doc.expiryDate!))} days ago)</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              {editingDocId === doc.id ? (
                                <div className="flex items-center space-x-1 bg-white p-1 rounded border border-gray-200 shadow-sm">
                                  <input
                                    type="date"
                                    value={tempExpiryDate}
                                    onChange={(e) => setTempExpiryDate(e.target.value)}
                                    className="bg-white border border-gray-100 px-2 py-0.5 rounded text-[10px] font-semibold text-gray-800 focus:outline-none"
                                  />
                                  <button
                                    onClick={() => {
                                      onUpdateExpiry(doc.id, tempExpiryDate);
                                      setEditingDocId(null);
                                    }}
                                    className="bg-blue-900 text-white px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer"
                                  >
                                    Save
                                  </button>
                                  <button
                                    onClick={() => setEditingDocId(null)}
                                    className="bg-gray-100 text-gray-500 px-2 py-0.5 rounded text-[10px] cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <>
                                  <button
                                    onClick={() => { setEditingDocId(doc.id); setTempExpiryDate(doc.expiryDate || ''); }}
                                    className="text-[10px] bg-white hover:bg-gray-50 border border-gray-200 px-2.5 py-1 rounded-lg text-gray-700 font-semibold cursor-pointer"
                                  >
                                    Update
                                  </button>
                                  <a href={doc.url} target="_blank" rel="noreferrer" className="text-xs bg-white hover:bg-gray-50 border border-gray-200 p-1 rounded-lg text-gray-500">
                                    <Eye className="w-3.5 h-3.5" />
                                  </a>
                                </>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Critical 0-30 Days Left Node */}
                <div className="relative">
                  {/* Timeline dot */}
                  <div className={`absolute -left-[31px] top-1 ${criticalDocs.length > 0 ? 'bg-red-500 animate-pulse' : 'bg-gray-300'} border-4 border-white rounded-full w-4.5 h-4.5 shadow-sm`} />
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-black text-red-700 bg-red-50 px-2 py-0.5 rounded border border-red-100">Critical: 0 - 30 Days Left ({criticalDocs.length})</span>
                    </div>
                    
                    {criticalDocs.length > 0 ? (
                      <div className="space-y-2">
                        {criticalDocs.map(doc => (
                          <div key={doc.id} className="bg-red-50/20 p-3 rounded-xl border border-red-100/70 flex justify-between items-center text-xs">
                            <div className="space-y-1">
                              <p className="font-bold text-gray-900">{doc.name}</p>
                              <p className="text-[10px] text-red-600 font-extrabold flex items-center">
                                <AlertTriangle className="w-3 h-3 mr-1 animate-bounce" />
                                Expires in {getDaysRemaining(doc.expiryDate!)} days ({doc.expiryDate})
                              </p>
                            </div>
                            <div className="flex items-center space-x-2">
                              {editingDocId === doc.id ? (
                                <div className="flex items-center space-x-1 bg-white p-1 rounded border border-gray-200 shadow-sm">
                                  <input
                                    type="date"
                                    value={tempExpiryDate}
                                    onChange={(e) => setTempExpiryDate(e.target.value)}
                                    className="bg-white border border-gray-100 px-2 py-0.5 rounded text-[10px] font-semibold text-gray-800 focus:outline-none"
                                  />
                                  <button
                                    onClick={() => {
                                      onUpdateExpiry(doc.id, tempExpiryDate);
                                      setEditingDocId(null);
                                    }}
                                    className="bg-blue-900 text-white px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer"
                                  >
                                    Save
                                  </button>
                                  <button
                                    onClick={() => setEditingDocId(null)}
                                    className="bg-gray-100 text-gray-500 px-2 py-0.5 rounded text-[10px] cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <>
                                  <button
                                    onClick={() => { setEditingDocId(doc.id); setTempExpiryDate(doc.expiryDate || ''); }}
                                    className="text-[10px] bg-white hover:bg-gray-50 border border-gray-200 px-2.5 py-1 rounded-lg text-gray-700 font-semibold cursor-pointer"
                                  >
                                    Update
                                  </button>
                                  <a href={doc.url} target="_blank" rel="noreferrer" className="text-xs bg-white hover:bg-gray-50 border border-gray-200 p-1 rounded-lg text-gray-500">
                                    <Eye className="w-3.5 h-3.5" />
                                  </a>
                                </>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400 font-medium italic">No documents expiring in the next 30 days.</p>
                    )}
                  </div>
                </div>

                {/* Warning 31-60 Days Left Node */}
                <div className="relative">
                  {/* Timeline dot */}
                  <div className={`absolute -left-[31px] top-1 ${warningDocs.length > 0 ? 'bg-amber-500' : 'bg-gray-300'} border-4 border-white rounded-full w-4.5 h-4.5 shadow-sm`} />
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-black text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-100">Warning: 31 - 60 Days Left ({warningDocs.length})</span>
                    </div>
                    
                    {warningDocs.length > 0 ? (
                      <div className="space-y-2">
                        {warningDocs.map(doc => (
                          <div key={doc.id} className="bg-amber-50/20 p-3 rounded-xl border border-amber-100/50 flex justify-between items-center text-xs">
                            <div className="space-y-1">
                              <p className="font-bold text-gray-900">{doc.name}</p>
                              <p className="text-[10px] text-amber-600 font-bold">Expires in {getDaysRemaining(doc.expiryDate!)} days ({doc.expiryDate})</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              {editingDocId === doc.id ? (
                                <div className="flex items-center space-x-1 bg-white p-1 rounded border border-gray-200 shadow-sm">
                                  <input
                                    type="date"
                                    value={tempExpiryDate}
                                    onChange={(e) => setTempExpiryDate(e.target.value)}
                                    className="bg-white border border-gray-100 px-2 py-0.5 rounded text-[10px] font-semibold text-gray-800 focus:outline-none"
                                  />
                                  <button
                                    onClick={() => {
                                      onUpdateExpiry(doc.id, tempExpiryDate);
                                      setEditingDocId(null);
                                    }}
                                    className="bg-blue-900 text-white px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer"
                                  >
                                    Save
                                  </button>
                                  <button
                                    onClick={() => setEditingDocId(null)}
                                    className="bg-gray-100 text-gray-500 px-2 py-0.5 rounded text-[10px] cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <>
                                  <button
                                    onClick={() => { setEditingDocId(doc.id); setTempExpiryDate(doc.expiryDate || ''); }}
                                    className="text-[10px] bg-white hover:bg-gray-50 border border-gray-200 px-2.5 py-1 rounded-lg text-gray-700 font-semibold cursor-pointer"
                                  >
                                    Update
                                  </button>
                                  <a href={doc.url} target="_blank" rel="noreferrer" className="text-xs bg-white hover:bg-gray-50 border border-gray-200 p-1 rounded-lg text-gray-500">
                                    <Eye className="w-3.5 h-3.5" />
                                  </a>
                                </>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400 font-medium italic">No documents expiring in 31 to 60 days.</p>
                    )}
                  </div>
                </div>

                {/* Advisory 61-90 Days Left Node */}
                <div className="relative">
                  {/* Timeline dot */}
                  <div className={`absolute -left-[31px] top-1 ${advisoryDocs.length > 0 ? 'bg-blue-500' : 'bg-gray-300'} border-4 border-white rounded-full w-4.5 h-4.5 shadow-sm`} />
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-black text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">Advisory: 61 - 90 Days Left ({advisoryDocs.length})</span>
                    </div>
                    
                    {advisoryDocs.length > 0 ? (
                      <div className="space-y-2">
                        {advisoryDocs.map(doc => (
                          <div key={doc.id} className="bg-blue-50/20 p-3 rounded-xl border border-blue-100/50 flex justify-between items-center text-xs">
                            <div className="space-y-1">
                              <p className="font-bold text-gray-900">{doc.name}</p>
                              <p className="text-[10px] text-blue-600 font-bold">Expires in {getDaysRemaining(doc.expiryDate!)} days ({doc.expiryDate})</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              {editingDocId === doc.id ? (
                                <div className="flex items-center space-x-1 bg-white p-1 rounded border border-gray-200 shadow-sm">
                                  <input
                                    type="date"
                                    value={tempExpiryDate}
                                    onChange={(e) => setTempExpiryDate(e.target.value)}
                                    className="bg-white border border-gray-100 px-2 py-0.5 rounded text-[10px] font-semibold text-gray-800 focus:outline-none"
                                  />
                                  <button
                                    onClick={() => {
                                      onUpdateExpiry(doc.id, tempExpiryDate);
                                      setEditingDocId(null);
                                    }}
                                    className="bg-blue-900 text-white px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer"
                                  >
                                    Save
                                  </button>
                                  <button
                                    onClick={() => setEditingDocId(null)}
                                    className="bg-gray-100 text-gray-500 px-2 py-0.5 rounded text-[10px] cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <>
                                  <button
                                    onClick={() => { setEditingDocId(doc.id); setTempExpiryDate(doc.expiryDate || ''); }}
                                    className="text-[10px] bg-white hover:bg-gray-50 border border-gray-200 px-2.5 py-1 rounded-lg text-gray-700 font-semibold cursor-pointer"
                                  >
                                    Update
                                  </button>
                                  <a href={doc.url} target="_blank" rel="noreferrer" className="text-xs bg-white hover:bg-gray-50 border border-gray-200 p-1 rounded-lg text-gray-500">
                                    <Eye className="w-3.5 h-3.5" />
                                  </a>
                                </>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400 font-medium italic">No documents expiring in 61 to 90 days.</p>
                    )}
                  </div>
                </div>

                {/* Upcoming > 90 Days Left Node */}
                {safeDocs.length > 0 && (
                  <div className="relative">
                    {/* Timeline dot */}
                    <div className="absolute -left-[31px] top-1 bg-emerald-500 border-4 border-white rounded-full w-4.5 h-4.5 shadow-sm" />
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">Safe: Over 90 Days Left ({safeDocs.length})</span>
                      </div>
                      
                      <div className="space-y-2">
                        {safeDocs.map(doc => (
                          <div key={doc.id} className="bg-emerald-50/20 p-3 rounded-xl border border-emerald-100/50 flex justify-between items-center text-xs">
                            <div className="space-y-1">
                              <p className="font-bold text-gray-900">{doc.name}</p>
                              <p className="text-[10px] text-emerald-600 font-bold">Expires in {getDaysRemaining(doc.expiryDate!)} days ({doc.expiryDate})</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              {editingDocId === doc.id ? (
                                <div className="flex items-center space-x-1 bg-white p-1 rounded border border-gray-200 shadow-sm">
                                  <input
                                    type="date"
                                    value={tempExpiryDate}
                                    onChange={(e) => setTempExpiryDate(e.target.value)}
                                    className="bg-white border border-gray-100 px-2 py-0.5 rounded text-[10px] font-semibold text-gray-800 focus:outline-none"
                                  />
                                  <button
                                    onClick={() => {
                                      onUpdateExpiry(doc.id, tempExpiryDate);
                                      setEditingDocId(null);
                                    }}
                                    className="bg-blue-900 text-white px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer"
                                  >
                                    Save
                                  </button>
                                  <button
                                    onClick={() => setEditingDocId(null)}
                                    className="bg-gray-100 text-gray-500 px-2 py-0.5 rounded text-[10px] cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <>
                                  <button
                                    onClick={() => { setEditingDocId(doc.id); setTempExpiryDate(doc.expiryDate || ''); }}
                                    className="text-[10px] bg-white hover:bg-gray-50 border border-gray-200 px-2.5 py-1 rounded-lg text-gray-700 font-semibold cursor-pointer"
                                  >
                                    Update
                                  </button>
                                  <a href={doc.url} target="_blank" rel="noreferrer" className="text-xs bg-white hover:bg-gray-50 border border-gray-200 p-1 rounded-lg text-gray-500">
                                    <Eye className="w-3.5 h-3.5" />
                                  </a>
                                </>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </div>

            {/* Manage Lifetime Documents Section */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
              <div className="space-y-1">
                <h4 className="text-sm font-black text-blue-950 flex items-center">
                  <Clock className="w-4 h-4 mr-1.5 text-blue-900" />
                  Vault Documents with Lifetime / No Expiry ({lifetimeDocs.length})
                </h4>
                <p className="text-xs text-gray-500 font-medium leading-relaxed">
                  These documents currently do not have an expiration date tracked. If any have a dynamic validity period, set an expiry date below to activate automated warnings.
                </p>
              </div>

              {lifetimeDocs.length > 0 ? (
                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {lifetimeDocs.map(doc => (
                    <div key={doc.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100 flex justify-between items-center text-xs">
                      <div className="space-y-0.5">
                        <p className="font-bold text-gray-950">{doc.name}</p>
                        <span className="text-[9px] bg-gray-200 px-1.5 py-0.5 rounded text-gray-700 font-bold uppercase">{doc.category}</span>
                      </div>

                      <div className="flex items-center space-x-2">
                        {editingDocId === doc.id ? (
                          <div className="flex items-center space-x-1 bg-white p-1 rounded border border-gray-200 shadow-sm">
                            <input
                              type="date"
                              value={tempExpiryDate}
                              onChange={(e) => setTempExpiryDate(e.target.value)}
                              className="bg-white border border-gray-100 px-2 py-0.5 rounded text-[10px] font-semibold text-gray-800 focus:outline-none animate-fade-in"
                            />
                            <button
                              onClick={() => {
                                if (tempExpiryDate) {
                                  onUpdateExpiry(doc.id, tempExpiryDate);
                                }
                                setEditingDocId(null);
                              }}
                              className="bg-blue-900 text-white px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingDocId(null)}
                              className="bg-gray-100 text-gray-500 px-2.5 py-1 rounded-lg text-[10px] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => { setEditingDocId(doc.id); setTempExpiryDate(''); }}
                            className="text-xs bg-white hover:bg-gray-100 border border-gray-200 px-2.5 py-1 rounded-lg text-blue-900 font-extrabold flex items-center space-x-1 cursor-pointer transition-all duration-200"
                          >
                            <Calendar className="w-3.5 h-3.5" />
                            <span>Track Expiry</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400 font-medium italic text-center py-4 bg-gray-50 rounded-xl">All your vault documents have expiry dates tracked.</p>
              )}
            </div>

          </div>
        );
      })()}

    </div>
  );
}
