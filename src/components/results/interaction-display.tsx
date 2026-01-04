
'use client';

import { useState, useEffect, useRef } from 'react';
import { type GenerateTailoredRecommendationsOutput } from '@/ai/flows/generate-tailored-recommendations';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Volume2, Loader, Pause, Workflow, CheckCircle, ShieldCheck } from "lucide-react";
import { generateAudio } from '@/ai/flows/generate-audio';
import { Button } from '../ui/button';
import { useToast } from '@/hooks/use-toast';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../ui/collapsible';
import { Separator } from '../ui/separator';
import { SeverityBadge, type Severity, type SeverityBadgeTranslations } from './severity-badge';
import { type Locale } from '@/lib/i18n';

type Recommendation = GenerateTailoredRecommendationsOutput['recommendations'][0];
type AudioState = 'idle' | 'loading' | 'playing' | 'paused';

export type InteractionDisplayTranslations = SeverityBadgeTranslations & {
    learnMore: string;
    mechanismOfAction: string;
    patientRecommendations: string;
    listen: string;
}

export function InteractionDisplay({ recommendation, translations, locale }: { recommendation: Recommendation; translations: InteractionDisplayTranslations, locale: Locale }) {
    const [audioState, setAudioState] = useState<AudioState>('idle');
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const { toast } = useToast();

    useEffect(() => {
        // Cleanup audio element on component unmount
        const audio = audioRef.current;
        return () => {
            if (audio) {
                audio.pause();
            }
        };
    }, []);

    const handlePlayPause = async () => {
        if (audioState === 'loading') return;

        const audio = audioRef.current;

        if (audioState === 'playing' && audio) {
            audio.pause();
            return;
        }

        if (audioState === 'paused' && audio) {
            audio.play();
            return;
        }

        if (audioState === 'idle') {
            setAudioState('loading');
            try {
                const textToSpeak = `
                    Interaction with ${recommendation.foodName}.
                    Severity is ${recommendation.severity}.
                    ${recommendation.description}.
                    ${translations.patientRecommendations}: ${recommendation.patientActions.join('. ')}.
                `;
                const audioDataUri = await generateAudio({ textToSpeak, language: locale });
                const newAudio = new Audio(audioDataUri);
                
                newAudio.onplay = () => setAudioState('playing');
                newAudio.onpause = () => setAudioState('paused');
                newAudio.onended = () => {
                  setAudioState('idle');
                  audioRef.current = null;
                };

                audioRef.current = newAudio;
                newAudio.play();
            } catch (error) {
                console.error("Failed to generate or play audio:", error);
                toast({
                  variant: "destructive",
                  title: "Audio Generation Failed",
                  description: "The audio service is temporarily unavailable. Please try again in a moment.",
                });
                setAudioState('idle');
            }
        }
    };

    const renderAudioIcon = () => {
        switch (audioState) {
            case 'loading':
                return <Loader className="h-5 w-5 animate-spin" />;
            case 'playing':
                return <Pause className="h-5 w-5" />;
            case 'paused':
            case 'idle':
            default:
                return <Volume2 className="h-5 w-5" />;
        }
    }

    const hasLearnMore = recommendation.mechanismOfAction?.length > 0 || recommendation.patientActions?.length > 0;
    const severity = recommendation.severity as Severity;

    const severityBorderColor = {
        severe: 'border-chart-3',
        moderate: 'border-chart-1',
        mild: 'border-chart-2',
    }[severity] || 'border-primary';

    return (
        <Card className={`shadow-md bg-background border-l-4 ${severityBorderColor}`}>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div className="flex-grow space-y-2">
                <CardTitle className="flex items-center gap-2 font-headline text-xl text-foreground">
                    {recommendation.foodName}
                </CardTitle>
                <SeverityBadge severity={severity} translations={translations} />
              </div>
              <Button variant="ghost" size="icon" onClick={handlePlayPause} disabled={audioState === 'loading'}>
                {renderAudioIcon()}
                <span className="sr-only">{translations.listen}</span>
              </Button>
            </div>
            <CardDescription className="pt-2 text-base">
              {recommendation.description}
            </CardDescription>
          </CardHeader>
          {hasLearnMore && (
            <>
              <Separator className="mx-6 w-auto" />
              <CardContent>
                <Collapsible>
                  <CollapsibleTrigger asChild>
                    <Button variant="link" className="p-0 h-auto text-muted-foreground">
                        <Workflow className="mr-2 h-4 w-4" />
                        {translations.learnMore}
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="pt-4 space-y-6">
                    {recommendation.mechanismOfAction && recommendation.mechanismOfAction.length > 0 && (
                        <div className="space-y-3">
                            <h4 className="font-semibold text-foreground flex items-center gap-2">
                                <Workflow className="h-5 w-5 text-primary" />
                                {translations.mechanismOfAction}
                            </h4>
                            <ul className="space-y-2 pl-2">
                                {recommendation.mechanismOfAction.map((step, index) => (
                                    <li key={index} className="flex items-start gap-3">
                                        <CheckCircle className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                                        <p className="text-sm text-foreground">{step}</p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    {recommendation.patientActions && recommendation.patientActions.length > 0 && (
                        <div className="space-y-3">
                            <h4 className="font-semibold text-foreground flex items-center gap-2">
                                <ShieldCheck className="h-5 w-5 text-primary" />
                                {translations.patientRecommendations}
                            </h4>
                            <ul className="space-y-2 pl-2">
                                {recommendation.patientActions.map((action, index) => (
                                    <li key={index} className="flex items-start gap-3">
                                        <CheckCircle className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                                        <p className="text-sm text-foreground">{action}</p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                  </CollapsibleContent>
                </Collapsible>
              </CardContent>
            </>
          )}
        </Card>
      );
}
