'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Pill, PlusCircle, Trash2 } from "lucide-react";
import { userProfile, medications as allMedications } from "@/lib/data";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getI18n, type I18n, type Locale } from "@/lib/i18n";
import { Skeleton } from "@/components/ui/skeleton";

function LoadingSkeleton() {
    return (
        <>
            <div className="flex items-center justify-between">
                <Skeleton className="h-9 w-48" />
                <Skeleton className="h-10 w-36" />
            </div>
            <Card className="mt-4">
                <CardHeader>
                    <Skeleton className="h-7 w-1/3" />
                    <Skeleton className="h-5 w-3/4" />
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-lg bg-secondary gap-4">
                        <div className="flex items-center gap-4">
                            <Skeleton className="h-6 w-6 rounded-full" />
                            <div>
                                <Skeleton className="h-5 w-24" />
                                <Skeleton className="h-4 w-32 mt-1" />
                            </div>
                        </div>
                         <div className="flex items-center gap-2 self-end sm:self-center">
                            <Skeleton className="h-9 w-20" />
                            <Skeleton className="h-9 w-9" />
                        </div>
                    </div>
                     <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-lg bg-secondary gap-4">
                        <div className="flex items-center gap-4">
                            <Skeleton className="h-6 w-6 rounded-full" />
                            <div>
                                <Skeleton className="h-5 w-24" />
                                <Skeleton className="h-4 w-32 mt-1" />
                            </div>
                        </div>
                         <div className="flex items-center gap-2 self-end sm:self-center">
                            <Skeleton className="h-9 w-20" />
                            <Skeleton className="h-9 w-9" />
                        </div>
                    </div>
                </CardContent>
            </Card>
        </>
    );
}


export default function MedicationsPage() {
    const params = useParams();
    const locale = params.locale as Locale || 'en';
    const [i18n, setI18n] = useState<I18n | null>(null);

    useEffect(() => {
        getI18n(locale).then(setI18n);
    }, [locale]);

    const [userMedications, setUserMedications] = useState(
        allMedications.filter(m => userProfile.medications.includes(m.id))
    );
    const { toast } = useToast();

    if (!i18n) {
        return <LoadingSkeleton />;
    }

    const { t } = i18n;

    const handleRemoveMedication = (medicationId: string) => {
        setUserMedications(currentMeds => currentMeds.filter(m => m.id !== medicationId));
        toast({
            title: t('medications.toast.removedTitle'),
            description: t('medications.toast.removedDescription', { 
                medicationName: allMedications.find(m => m.id === medicationId)?.genericName || '' 
            }),
        });
    };

    return (
        <>
            <div className="flex items-center justify-between">
                <h1 className="text-lg font-semibold md:text-2xl font-headline text-foreground">
                    {t('medications.title')}
                </h1>
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    {t('medications.addButton')}
                </Button>
            </div>
            <Card className="mt-4">
                <CardHeader>
                    <CardTitle>{t('medications.listTitle')}</CardTitle>
                    <CardDescription>
                        {t('medications.listDescription')}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {userMedications.length > 0 ? (
                        userMedications.map(med => (
                            <div key={med.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-lg bg-secondary gap-4">
                                <div className="flex items-center gap-4">
                                    <Pill className="h-6 w-6 text-primary" />
                                    <div>
                                        <h3 className="font-semibold text-foreground">{med.genericName}</h3>
                                        <p className="text-sm text-muted-foreground">{med.brandNames.join(', ')}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 self-end sm:self-center">
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={`/${locale}/check?medication=${encodeURIComponent(med.genericName)}`}>
                                            {t('medications.checkButton')}
                                        </Link>
                                    </Button>
                                    <Button variant="ghost" size="icon" onClick={() => handleRemoveMedication(med.id)}>
                                        <Trash2 className="h-4 w-4" />
                                        <span className="sr-only">{t('medications.removeButton')}</span>
                                    </Button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="flex flex-col items-center justify-center text-center py-12">
                            <Pill className="h-12 w-12 text-muted-foreground" />
                            <h3 className="text-xl font-bold tracking-tight font-headline text-foreground mt-4">
                                {t('medications.empty.title')}
                            </h3>
                            <p className="text-sm text-muted-foreground mt-2">
                                {t('medications.empty.description')}
                            </p>
                            <Button className="mt-4">
                                <PlusCircle className="mr-2 h-4 w-4" />
                                {t('medications.empty.addButton')}
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </>
    );
}
