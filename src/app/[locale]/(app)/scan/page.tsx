'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Camera, ScanLine, Upload, X, Pill, Sparkles } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from '@/components/ui/skeleton';
import { extractMedicationsFromImage, type ExtractMedicationsFromImageOutput } from '@/ai/flows/extract-medications-from-image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { getI18n, type I18n, type Locale } from '@/lib/i18n';

type ScanState = 'idle' | 'scanning' | 'captured' | 'loading' | 'results';

function LoadingSkeleton() {
  return (
    <>
      <div className="flex items-center">
        <Skeleton className="h-9 w-64" />
      </div>
      <Card className="mt-4 w-full">
        <CardContent className="flex flex-1 items-center justify-center rounded-lg py-12 md:py-16">
          <div className="flex flex-col items-center gap-4 text-center">
            <Skeleton className="h-16 w-16" />
            <Skeleton className="h-8 w-56" />
            <Skeleton className="h-5 w-80" />
            <div className="flex gap-4 pt-4">
              <Skeleton className="h-12 w-36" />
              <Skeleton className="h-12 w-36" />
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}

export default function ScanPage() {
  const [scanState, setScanState] = useState<ScanState>('idle');
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [extractedMeds, setExtractedMeds] = useState<ExtractMedicationsFromImageOutput | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const params = useParams();
  const locale = params.locale as Locale || 'en';
  const [i18n, setI18n] = useState<I18n | null>(null);

  useEffect(() => {
    getI18n(locale).then(setI18n);
  }, [locale]);
  
  useEffect(() => {
    return () => {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const getCameraPermission = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (i18n) {
        toast({
            variant: 'destructive',
            title: i18n.t('scan.toast.cameraUnsupported'),
            description: i18n.t('scan.cameraUnsupported'),
        });
      }
      setHasCameraPermission(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setHasCameraPermission(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setScanState('scanning');
    } catch (error) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      if (i18n) {
        toast({
          variant: 'destructive',
          title: i18n.t('scan.toast.permissionDenied'),
          description: i18n.t('scan.permissionDenied'),
        });
      }
      setScanState('idle');
    }
  };

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setCapturedImage(dataUrl);
        setScanState('captured');
        if (videoRef.current?.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
      }
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        setCapturedImage(dataUrl);
        setScanState('captured');
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async () => {
    if (!capturedImage) return;
    setScanState('loading');
    try {
      const result = await extractMedicationsFromImage({ photoDataUri: capturedImage });
      setExtractedMeds(result);
      setScanState('results');
    } catch (error) {
      console.error('Failed to extract medications:', error);
      if (i18n) {
        toast({
          variant: "destructive",
          title: i18n.t('scan.toast.analysisFailed'),
          description: i18n.t('scan.toast.analysisFailedDescription'),
        });
      }
      setScanState('captured');
    }
  };

  const reset = () => {
    setCapturedImage(null);
    setExtractedMeds(null);
    setHasCameraPermission(null);
    setScanState('idle');
    if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
    }
  };

  if (!i18n) {
    return <LoadingSkeleton />;
  }

  const { t } = i18n;

  const renderContent = () => {
    switch (scanState) {
      case 'idle':
        return (
          <div className="flex flex-col items-center gap-4 text-center">
            <ScanLine className="h-16 w-16 text-muted-foreground" />
            <h3 className="text-2xl font-bold tracking-tight font-headline text-foreground">
              {t('scan.idle.title')}
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              {t('scan.idle.description')}
            </p>
            <div className="flex gap-4 pt-4">
              <Button onClick={getCameraPermission} size="lg">
                <Camera className="mr-2 h-5 w-5" />
                {t('scan.idle.cameraButton')}
              </Button>
              <Button variant="outline" size="lg" onClick={() => fileInputRef.current?.click()}>
                <Upload className="mr-2 h-5 w-5" />
                {t('scan.idle.uploadButton')}
              </Button>
              <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                  accept="image/*"
              />
            </div>
            {hasCameraPermission === false && (
                <Alert variant="destructive" className="mt-4 text-left">
                    <AlertTitle>{t('scan.alert.title')}</AlertTitle>
                    <AlertDescription>
                      {t('scan.alert.description')}
                    </AlertDescription>
                </Alert>
            )}
          </div>
        );
      case 'scanning':
        return (
          <div className="w-full flex flex-col items-center gap-4">
            <video ref={videoRef} className="w-full max-w-md aspect-video rounded-md bg-black" autoPlay muted playsInline />
            <Button onClick={handleCapture} size="lg" className="w-full max-w-md">{t('scan.captureButton')}</Button>
            <Button variant="ghost" onClick={reset}>{t('scan.cancelButton')}</Button>
          </div>
        );
      case 'captured':
        return (
          <div className="w-full flex flex-col items-center gap-4">
            <img src={capturedImage!} alt="Captured prescription" className="w-full max-w-md rounded-md" />
            <Button onClick={processImage} size="lg" className="w-full max-w-md">
                <Sparkles className="mr-2 h-5 w-5" />
                {t('scan.analyzeButton')}
            </Button>
            <Button variant="ghost" onClick={reset}>{t('scan.startOverButton')}</Button>
          </div>
        );
      case 'loading':
        return (
            <div className="flex flex-col items-center gap-4 text-center">
                <h3 className="text-2xl font-bold tracking-tight font-headline text-foreground">{t('scan.loading.title')}</h3>
                <p className="text-sm text-muted-foreground">{t('scan.loading.description')}</p>
                <div className="w-full max-w-md space-y-4 pt-4">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </div>
            </div>
        );
      case 'results':
        return (
          <div className="w-full max-w-md flex flex-col items-center gap-6">
            <Card className="w-full bg-secondary">
                <CardHeader>
                    <CardTitle className="text-xl font-headline">{t('scan.results.title')}</CardTitle>
                    <CardDescription>{t('scan.results.description')}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    {extractedMeds?.medications && extractedMeds.medications.length > 0 ? (
                        extractedMeds.medications.map((med, index) => (
                            <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-background shadow-sm">
                                <span className="font-semibold text-foreground flex items-center gap-2">
                                    <Pill className="h-5 w-5 text-primary" />
                                    {med}
                                </span>
                                <Button asChild variant="link" size="sm">
                                    <Link href={`/${locale}/check?medication=${encodeURIComponent(med)}`}>
                                        {t('scan.results.checkInteraction')}
                                    </Link>
                                </Button>
                            </div>
                        ))
                    ) : (
                        <p className="text-muted-foreground text-center py-4">{t('scan.results.noMedsFound')}</p>
                    )}
                </CardContent>
            </Card>
            <Button variant="outline" onClick={reset}>
                <X className="mr-2 h-4 w-4" />
                {t('scan.results.scanAnother')}
            </Button>
          </div>
        );
    }
  };


  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl font-headline text-foreground">
          {t('scan.title')}
        </h1>
      </div>
      <Card className="mt-4 w-full">
        <CardContent className="flex flex-1 items-center justify-center rounded-lg py-12 md:py-16">
          {renderContent()}
        </CardContent>
      </Card>
      <canvas ref={canvasRef} className="hidden" />
    </>
  );
}
