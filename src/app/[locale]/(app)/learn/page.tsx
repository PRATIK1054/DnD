import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getI18n, type Locale } from "@/lib/i18n";

export default async function LearnPage({ params }: { params: { locale: Locale }}) {
  const { t } = await getI18n(params.locale);

  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl font-headline text-foreground">
          {t('learn.title')}
        </h1>
      </div>
      <div className="grid gap-8 mt-4">
        <Card>
          <CardHeader>
            <CardTitle>{t('learn.cardTitle')}</CardTitle>
            <CardDescription>
              {t('learn.cardDescription')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger>{t('learn.q1')}</AccordionTrigger>
                <AccordionContent>
                  {t('learn.a1')}
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionTrigger>{t('learn.q2')}</AccordionTrigger>
                <AccordionContent>
                  {t('learn.a2')}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
