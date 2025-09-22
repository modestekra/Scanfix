'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Camera, RotateCcw, X, Check, Smartphone, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'

interface CameraComponentProps {
  onCapture: (imageData: string) => void
  onClose: () => void
}

export default function CameraComponent({ onCapture, onClose }: CameraComponentProps) {
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment')
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isMobile, setIsMobile] = useState(false)
  
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Check if device is mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent))
    }
    checkMobile()
  }, [])

  useEffect(() => {
    startCamera()
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop())
      }
    }
  }, [facingMode])

  const startCamera = async () => {
    try {
      setIsLoading(true)
      setError(null)
      
      // Stop any existing stream
      if (stream) {
        stream.getTracks().forEach(track => track.stop())
      }

      // Check if browser supports mediaDevices
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Votre navigateur ne supporte pas l\'accès à la caméra. Veuillez utiliser un navigateur moderne comme Chrome, Firefox ou Safari.')
      }

      // Check if we're in a secure context (HTTPS or localhost)
      if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
        throw new Error('L\'accès à la caméra nécessite une connexion sécurisée (HTTPS). En développement, utilisez localhost.')
      }

      // Try different camera configurations with fallbacks
      const cameraConfigs = [
        // First try: specified camera with high quality
        {
          video: {
            facingMode: facingMode,
            width: { ideal: 1920 },
            height: { ideal: 1080 }
          }
        },
        // Fallback: any camera with medium quality
        {
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 }
          }
        },
        // Last resort: any camera available
        {
          video: true
        }
      ]

      let mediaStream: MediaStream | null = null
      let lastError: Error | null = null

      // Try each configuration until one works
      for (const config of cameraConfigs) {
        try {
          mediaStream = await navigator.mediaDevices.getUserMedia(config)
          if (mediaStream) break
        } catch (err) {
          lastError = err as Error
          console.warn('Camera config failed, trying next...', config, err)
        }
      }

      if (!mediaStream) {
        throw lastError || new Error('Impossible d\'accéder à la caméra avec aucune configuration.')
      }

      setStream(mediaStream)

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
        videoRef.current.onloadedmetadata = () => {
          setIsLoading(false)
        }
        
        // Handle video errors
        videoRef.current.onerror = () => {
          setError('Erreur lors du chargement du flux vidéo.')
          setIsLoading(false)
        }
      }
    } catch (err: any) {
      console.error('Erreur d\'accès à la caméra:', err)
      
      // Provide more specific error messages based on the error type
      let errorMessage = 'Impossible d\'accéder à la caméra. Veuillez vérifier les permissions.'
      
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorMessage = 'Accès à la caméra refusé. Veuillez autoriser l\'accès à la caméra dans les paramètres de votre navigateur et rafraîchir la page.'
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errorMessage = 'Aucune caméra trouvée. Veuillez vérifier que votre appareil dispose d\'une caméra.'
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        errorMessage = 'La caméra est déjà utilisée par une autre application. Veuillez fermer les autres applications utilisant la caméra.'
      } else if (err.name === 'OverconstrainedError' || err.name === 'ConstraintNotSatisfiedError') {
        errorMessage = 'Les contraintes de la caméra ne peuvent pas être satisfaites. Veuillez réessayer avec un autre appareil.'
      } else if (err.message) {
        errorMessage = err.message
      }
      
      setError(errorMessage)
      setIsLoading(false)
      toast.error('Erreur d\'accès à la caméra')
    }
  }

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current
      const canvas = canvasRef.current
      const context = canvas.getContext('2d')

      if (context) {
        // Définir les dimensions du canvas pour correspondre à la vidéo
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight

        // Dessiner l'image de la vidéo sur le canvas
        context.drawImage(video, 0, 0, canvas.width, canvas.height)

        // Appliquer un traitement d'image de base pour améliorer la qualité
        const imageData = context.getImageData(0, 0, canvas.width, canvas.height)
        const data = imageData.data

        // Améliorer le contraste et la netteté
        for (let i = 0; i < data.length; i += 4) {
          // Augmenter légèrement le contraste
          data[i] = Math.min(255, data[i] * 1.1)     // Red
          data[i + 1] = Math.min(255, data[i + 1] * 1.1) // Green
          data[i + 2] = Math.min(255, data[i + 2] * 1.1) // Blue
        }

        context.putImageData(imageData, 0, 0)

        // Convertir en base64
        const imageDataUrl = canvas.toDataURL('image/jpeg', 0.9)
        setCapturedImage(imageDataUrl)
      }
    }
  }

  const retakePhoto = () => {
    setCapturedImage(null)
  }

  const confirmCapture = () => {
    if (capturedImage) {
      onCapture(capturedImage)
      onClose()
    }
  }

  const switchCamera = () => {
    // Toggle between front and back camera
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user')
  }

  if (error) {
    return (
      <Card className="w-full max-w-lg mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            Caméra
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <div className="flex items-center justify-center text-yellow-600 mb-2">
            <AlertCircle className="h-5 w-5 mr-2" />
            <span className="font-medium">Accès à la caméra nécessaire</span>
          </div>
          <p className="text-red-500">{error}</p>
          <div className="space-y-2">
            <Button onClick={onClose} variant="outline" className="w-full">
              Fermer
            </Button>
            <Button onClick={startCamera} className="w-full">
              Réessayer
            </Button>
          </div>
          <div className="text-xs text-gray-500 space-y-1">
            <p><strong>Conseils de dépannage :</strong></p>
            <p>• Vérifiez que votre caméra est bien connectée</p>
            <p>• Autorisez l'accès à la caméra dans votre navigateur</p>
            <p>• Fermez les autres applications utilisant la caméra</p>
            <p>• Utilisez Chrome, Firefox ou Safari</p>
            {isMobile && (
              <p>• Sur mobile, assurez-vous d'avoir autorisé l'accès à la caméra dans les paramètres</p>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-lg mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            Scanner un document
            {isMobile && <Smartphone className="h-4 w-4 text-blue-500" />}
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading && (
          <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
              <p className="text-sm text-gray-600">Accès à la caméra...</p>
            </div>
          </div>
        )}

        {!isLoading && !capturedImage && (
          <div className="relative">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full aspect-video bg-black rounded-lg object-cover"
            />
            {/* Guide de cadrage pour document */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="border-2 border-dashed border-white/50 rounded-lg w-4/5 h-3/4 flex items-center justify-center">
                <p className="text-white/70 text-sm">
                  {isMobile ? 'Cadrez le document' : 'Positionnez le document ici'}
                </p>
              </div>
            </div>
          </div>
        )}

        {capturedImage && (
          <div className="relative">
            <img
              src={capturedImage}
              alt="Document capturé"
              className="w-full aspect-video object-cover rounded-lg"
            />
          </div>
        )}

        <div className="flex gap-2 justify-center">
          {capturedImage ? (
            <>
              <Button onClick={retakePhoto} variant="outline">
                <RotateCcw className="h-4 w-4 mr-2" />
                Recommencer
              </Button>
              <Button onClick={confirmCapture}>
                <Check className="h-4 w-4 mr-2" />
                Utiliser cette photo
              </Button>
            </>
          ) : (
            <>
              <Button onClick={switchCamera} variant="outline" disabled={isLoading}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Inverser
              </Button>
              <Button onClick={capturePhoto} disabled={isLoading}>
                <Camera className="h-4 w-4 mr-2" />
                Capturer
              </Button>
            </>
          )}
        </div>

        <canvas ref={canvasRef} className="hidden" />
      </CardContent>
    </Card>
  )
}