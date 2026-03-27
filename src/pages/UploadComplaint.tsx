import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserProfile } from '../types';
import { Camera, MapPin, Upload, AlertCircle, CheckCircle2, Loader2, Image as ImageIcon, ShieldCheck, RefreshCw, X } from 'lucide-react';
import { validateGarbageImage } from '../services/geminiService';

interface UploadComplaintProps {
  user: UserProfile;
}

export default function UploadComplaint({ user }: UploadComplaintProps) {
  const [image, setImage] = useState<string | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingLocation, setFetchingLocation] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [aiResult, setAiResult] = useState<{ isGarbage: boolean; confidence: number; reason: string } | null>(null);
  const [isLiveCamera, setIsLiveCamera] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const navigate = useNavigate();

  const fetchLocation = (highAccuracy = true) => {
    setFetchingLocation(true);
    setError('');
    
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      setFetchingLocation(false);
      return;
    }

    const options = {
      enableHighAccuracy: highAccuracy,
      timeout: highAccuracy ? 10000 : 15000,
      maximumAge: 0
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setError('');
        setFetchingLocation(false);
      },
      (err) => {
        console.error(`Error fetching location (highAccuracy=${highAccuracy}):`, err);
        
        if (highAccuracy) {
          // Fallback to low accuracy if high accuracy fails
          console.log("Retrying with low accuracy...");
          fetchLocation(false);
        } else {
          let msg = "Failed to get location. Please enable GPS and allow location access.";
          if (err.code === 1) msg = "Location access denied. Please enable it in your browser settings.";
          if (err.code === 3) msg = "Location request timed out. Please try again or use mock location.";
          setError(msg);
          setFetchingLocation(false);
        }
      },
      options
    );
  };

  useEffect(() => {
    fetchLocation();
  }, []);

  // Live Camera Logic
  useEffect(() => {
    let stream: MediaStream | null = null;

    if (isLiveCamera && videoRef.current) {
      navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' }, 
        audio: false 
      })
      .then(s => {
        stream = s;
        if (videoRef.current) {
          videoRef.current.srcObject = s;
        }
      })
      .catch(err => {
        console.error("Camera access error:", err);
        setError("Could not access camera. Please check permissions.");
        setIsLiveCamera(false);
      });
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isLiveCamera]);

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setImage(dataUrl);
        setIsLiveCamera(false);
        setAiResult(null);
      }
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setAiResult(null); // Reset AI result for new image
        setIsLiveCamera(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!image || !location) {
      setError("Please provide an image and allow location access.");
      return;
    }

    setLoading(true);
    setError('');

    try {
      // 1. AI Validation
      const validation = await validateGarbageImage(image);
      setAiResult(validation);

      if (!validation.isGarbage && validation.confidence > 0.8) {
        setError("AI detected this image might not be garbage. Please upload a clear photo of the waste.");
        setLoading(false);
        return;
      }

      // 2. Save to Local API
      const response = await fetch('/api/complaints', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: Math.random().toString(36).substr(2, 9),
          userId: user.uid,
          userName: user.displayName || user.email || 'Anonymous User',
          imageUrl: image,
          latitude: location.lat,
          longitude: location.lng,
          description,
          status: 'Pending',
          createdAt: new Date().toISOString(),
          aiValidation: validation
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save complaint');
      }

      setSuccess(true);
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err: any) {
      setError(err.message || "Failed to submit complaint.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="bg-white rounded-[2.5rem] shadow-xl border border-zinc-100 overflow-hidden">
        <div className="p-8 sm:p-12">
          <div className="flex items-center space-x-4 mb-8">
            <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center">
              <Camera className="h-6 w-6 text-emerald-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-zinc-900">Report Garbage</h1>
              <p className="text-zinc-500">Help us keep your neighborhood clean</p>
            </div>
          </div>

          {success ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="h-10 w-10 text-emerald-600" />
              </div>
              <h2 className="text-2xl font-bold text-zinc-900 mb-2">Complaint Submitted!</h2>
              <p className="text-zinc-500">Thank you for reporting. Redirecting to dashboard...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Image Upload / Live Camera */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="block text-sm font-bold text-zinc-700 uppercase tracking-wider">Photo of Garbage</label>
                    <div className="flex space-x-2">
                      <button 
                        type="button"
                        onClick={() => setIsLiveCamera(!isLiveCamera)}
                        className={cn(
                          "text-[10px] font-bold px-2 py-1 rounded-lg border transition-all",
                          isLiveCamera ? "bg-red-50 text-red-600 border-red-200" : "bg-emerald-50 text-emerald-600 border-emerald-200"
                        )}
                      >
                        {isLiveCamera ? "Cancel Camera" : "Live Camera"}
                      </button>
                    </div>
                  </div>
                  
                  <div className="aspect-square rounded-3xl border-2 border-dashed border-zinc-200 bg-zinc-50 flex flex-col items-center justify-center relative overflow-hidden group">
                    {isLiveCamera ? (
                      <div className="absolute inset-0 bg-black">
                        <video 
                          ref={videoRef} 
                          autoPlay 
                          playsInline 
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute bottom-6 left-0 right-0 flex justify-center">
                          <button
                            type="button"
                            onClick={capturePhoto}
                            className="w-16 h-16 bg-white rounded-full border-4 border-emerald-500 flex items-center justify-center shadow-lg active:scale-95 transition-transform"
                          >
                            <div className="w-12 h-12 bg-emerald-500 rounded-full" />
                          </button>
                        </div>
                      </div>
                    ) : image ? (
                      <>
                        <img src={image} alt="Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-4">
                          <button 
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="p-3 bg-white rounded-full text-zinc-900 hover:scale-110 transition-transform"
                          >
                            <Upload className="h-6 w-6" />
                          </button>
                          <button 
                            type="button"
                            onClick={() => setImage(null)}
                            className="p-3 bg-white rounded-full text-red-600 hover:scale-110 transition-transform"
                          >
                            <X className="h-6 w-6" />
                          </button>
                        </div>
                      </>
                    ) : (
                      <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="flex flex-col items-center justify-center cursor-pointer w-full h-full"
                      >
                        <ImageIcon className="h-12 w-12 text-zinc-300 mb-4" />
                        <span className="text-zinc-500 font-medium">Click to upload or capture</span>
                      </div>
                    )}
                  </div>
                  <canvas ref={canvasRef} className="hidden" />
                  <input 
                    type="file" 
                    accept="image/*" 
                    capture="environment"
                    ref={fileInputRef}
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </div>

                {/* Details */}
                <div className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="block text-sm font-bold text-zinc-700 uppercase tracking-wider">Location Status</label>
                      <button 
                        type="button"
                        onClick={() => fetchLocation(true)}
                        className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center space-x-1"
                      >
                        <RefreshCw className={cn("h-3 w-3", fetchingLocation && "animate-spin")} />
                        <span>Retry GPS</span>
                      </button>
                    </div>
                    <div className={cn(
                      "p-4 rounded-2xl border flex items-center justify-between",
                      location ? "bg-emerald-50 border-emerald-100 text-emerald-700" : "bg-amber-50 border-amber-100 text-amber-700"
                    )}>
                      <div className="flex items-center space-x-3">
                        <MapPin className="h-5 w-5" />
                        <span className="text-sm font-medium">
                          {location ? `GPS: ${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` : fetchingLocation ? "Fetching location..." : "Location missing"}
                        </span>
                      </div>
                      {!location && (
                        <button 
                          type="button"
                          onClick={() => setLocation({ lat: 12.9716, lng: 77.5946 })} // Mock Bangalore location
                          className="text-[10px] font-bold bg-white/50 px-2 py-1 rounded-lg border border-amber-200 hover:bg-white transition-all"
                        >
                          Use Mock Location
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="block text-sm font-bold text-zinc-700 uppercase tracking-wider">Description (Optional)</label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Add any specific details about the location or type of waste..."
                      className="w-full h-32 p-4 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none resize-none transition-all"
                    />
                  </div>
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start space-x-3 text-red-700 text-sm">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {aiResult && (
                <div className={cn(
                  "p-4 rounded-2xl border flex items-start space-x-3 text-sm",
                  aiResult.isGarbage ? "bg-emerald-50 border-emerald-100 text-emerald-700" : "bg-amber-50 border-amber-100 text-amber-700"
                )}>
                  <ShieldCheck className="h-5 w-5 shrink-0" />
                  <div>
                    <p className="font-bold">AI Validation Result</p>
                    <p className="opacity-80">{aiResult.reason}</p>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !image || !location}
                className="w-full py-5 bg-emerald-600 text-white rounded-2xl font-bold text-lg hover:bg-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-emerald-200 flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-6 w-6 animate-spin" />
                    <span>Analyzing & Submitting...</span>
                  </>
                ) : (
                  <>
                    <Upload className="h-6 w-6" />
                    <span>Submit Report</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
