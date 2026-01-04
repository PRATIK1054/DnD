
'use client';

import { type GenerateTailoredRecommendationsOutput } from '@/ai/flows/generate-tailored-recommendations';
import { Card, CardContent } from '@/components/ui/card';
import { InteractionDisplay, type InteractionDisplayTranslations } from './interaction-display';
import { AlertTriangle } from 'lucide-react';
import { type Locale } from '@/lib/i18n';

export type InteractionListTranslations = InteractionDisplayTranslations & {
  noResultsTitle: string;
  noResultsDescription: string;
  resultsTitle: string;
  resultsDescription: string;
  noInteractionsFound: string;
}

export function InteractionList({
  results,
  medicationName,
  translations,
  locale,
}: {
  results: GenerateTailoredRecommendationsOutput | null;
  medicationName: string;
  translations: InteractionListTranslations;
  locale: Locale;
}) {

  if (!results) {
     return (
      <Card className="mt-4">
        <CardContent className="flex flex-col items-center justify-center text-center py-16 px-4">
          <AlertTriangle className="w-16 h-16 text-amber-500" />
          <h2 className="text-2xl font-bold font-headline text-foreground mt-4">{translations.noResultsTitle}</h2>
          <p className="mt-2 text-muted-foreground max-w-md">
            {translations.noResultsDescription}
          </p>
        </CardContent>
      </Card>
    );
  }

  const sortedRecommendations = [...results.recommendations].sort((a, b) => {
    const severityOrder = { severe: 0, moderate: 1, mild: 2 };
    return severityOrder[a.severity] - severityOrder[b.severity];
  });


  return (
      <div className="mt-4 space-y-6">
        <div>
          <h2 className="text-3xl font-bold font-headline text-foreground capitalize">
            {medicationName}
          </h2>
          <p className="text-lg text-muted-foreground">
            {translations.resultsDescription.replace('{{medicationName}}', medicationName)}
          </p>
        </div>

        {sortedRecommendations.length > 0 ? (
          sortedRecommendations.map((rec, index) => (
            <InteractionDisplay key={index} recommendation={rec} translations={translations} locale={locale} />
          ))
        ) : (
          <Card>
            <CardContent>
              <p className="py-6">{translations.noInteractionsFound.replace('{{medicationName}}', medicationName)}</p>
            </CardContent>
          </Card>
        )}
      </div>
    );
}
