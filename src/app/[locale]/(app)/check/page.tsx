
'use client';

import { useState, useRef, useEffect, Suspense } from 'react';
import { InteractionForm } from "@/components/check/interaction-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { generateTailoredRecommendations, type GenerateTailoredRecommendationsOutput } from '@/ai/flows/generate-tailored-recommendations';
import { InteractionList } from '@/components/results/interaction-list';
import { Skeleton } from '@/components/ui/skeleton';
import { useSearchParams } from 'next/navigation';
import { getI18n, type I18n, type Locale } from '@/lib/i18n';
import { useToast } from '@/hooks/use-toast';
import { useParams } from 'next/navigation';

function LoadingSkeleton() {
    return (
        <div className="mt-8 space-y-4">
            <div className="space-y-2">
                <Skeleton className="h-8 w-1/3" />
                <Skeleton className="h-5 w-1/2" />
            </div>
            <div className="space-y-6">
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-48 w-full" />
            </div>
        </div>
    );
}

function CheckInteractionClientPage() {
  const [results, setResults] = useState<GenerateTailoredRecommendationsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [medicationName, setMedicationName] = useState('');
  const fetchingMedicationRef = useRef<string | null>(null);
  const searchParams = useSearchParams();
  const params = useParams();
  const [i18n, setI18n] = useState<I18n | null>(null);
  const { toast } = useToast();
  
  const locale = (params.locale as Locale) || 'en';
  const medicationParam = searchParams.get('medication');

  useEffect(() => {
    getI18n(locale).then(i18n => {
      setI18n(i18n);
    });
  }, [locale]);

  const handleCheck = async (medName: string) => {
    const currentRequest = `${medName}-${locale}`;
    if (fetchingMedicationRef.current === currentRequest) {
      return;
    }
    
    fetchingMedicationRef.current = currentRequest;
    setIsLoading(true);
    setMedicationName(medName);
    setResults(null);
    try {
      const res = await generateTailoredRecommendations({ medicationName: medName, language: locale });
      setResults(res);
    } catch (error) {
      console.error("Failed to get interaction results:", error);
      setResults(null);
      toast({
        variant: "destructive",
        title: "Service Temporarily Unavailable",
        description: "The AI service is currently overloaded. Please try again in a moment.",
      });
    } finally {
      setIsLoading(false);
      fetchingMedicationRef.current = null;
    }
  };

  useEffect(() => {
    if (medicationParam && i18n) {
        handleCheck(medicationParam);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [medicationParam, i18n]);


  if (!i18n) {
    return <LoadingSkeleton />;
  }

  const { t } = i18n;

  const interactionListTranslations = {
    noResultsTitle: t('results.noResultsTitle'),
    noResultsDescription: t('results.noResultsDescription'),
    resultsTitle: t('results.resultsTitle'),
    resultsDescription: t('results.resultsDescription'),
    learnMore: t('results.learnMore'),
    mechanismOfAction: t('results.mechanismOfAction'),
    patientRecommendations: t('results.patientRecommendations'),
    listen: t('results.listen'),
    severe: t('results.severe'),
    moderate: t('results.moderate'),
    mild: t('results.mild'),
    noInteractionsFound: t('results.noInteractionsFound'),
  };

  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl font-headline text-foreground">
          {t('check.title')}
        </h1>
      </div>
      <Card className="w-full max-w-lg mx-auto shadow-none border-none bg-transparent mt-4">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl md:text-4xl font-headline text-foreground">{t('check.cardTitle')}</CardTitle>
          <CardDescription className="text-lg text-muted-foreground pt-2">
            {t('check.cardDescription')}
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <InteractionForm
            onCheck={handleCheck}
            isLoading={isLoading}
            formPlaceholder={t('check.formPlaceholder')}
            formButton={t('check.formButton')}
            initialValue={medicationParam || ''}
          />
        </CardContent>
      </Card>

      <div className="mt-8">
        {isLoading && <LoadingSkeleton />}
        {!isLoading && results && (
          <InteractionList
            results={results}
            medicationName={medicationName}
            translations={interactionListTranslations}
            locale={locale}
          />
        )}
      </div>
    </>
  );
}


export default function CheckInteractionPage() {
    return (
        <Suspense fallback={<LoadingSkeleton />}>
            <CheckInteractionClientPage />
        </Suspense>
    )
}
