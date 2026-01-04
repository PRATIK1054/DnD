'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BellRing, Pill, PlusCircle } from "lucide-react";
import { userProfile, medications } from "@/lib/data";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { getI18n, type I18n, type Locale } from "@/lib/i18n";
import { useParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";


type Reminder = {
    medicationId: string;
    time: string;
};

function LoadingSkeleton() {
    return (
        <>
            <div className="flex items-center">
                <Skeleton className="h-9 w-64" />
            </div>
            <Card className="mt-4">
                <CardHeader>
                    <Skeleton className="h-7 w-1/3" />
                    <Skeleton className="h-5 w-3/4" />
                </CardHeader>
                <CardContent className="space-y-4">
                    {[...Array(2)].map((_, i) => (
                        <div key={i} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-lg bg-secondary gap-4">
                            <div className="flex items-center gap-4">
                                <Skeleton className="h-6 w-6 rounded-full" />
                                <div>
                                    <Skeleton className="h-5 w-24" />
                                    <Skeleton className="h-4 w-32 mt-1" />
                                </div>
                            </div>
                            <div className="flex items-center gap-2 w-full sm:w-auto">
                                <Skeleton className="h-10 w-24" />
                                <Skeleton className="h-10 w-20" />
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
        </>
    )
}

export default function RemindersPage() {
  const [reminders, setReminders] = useState<Reminder[]>(userProfile.reminders);
  const userMedications = medications.filter(m => userProfile.medications.includes(m.id));
  const { toast } = useToast();
  const params = useParams();
  const locale = (params.locale as Locale) || 'en';
  const [i18n, setI18n] = useState<I18n | null>(null);

  useEffect(() => {
    getI18n(locale).then(setI18n);
  }, [locale]);


  const handleTimeChange = (medicationId: string, time: string) => {
    const existingReminder = reminders.find(r => r.medicationId === medicationId);
    if (existingReminder) {
        setReminders(reminders.map(r => r.medicationId === medicationId ? { ...r, time } : r));
    }
  };

  const handleSetReminder = (medicationId: string) => {
    const newTime = '09:00'; // Default time
    if (!reminders.some(r => r.medicationId === medicationId) && i18n) {
        setReminders([...reminders, { medicationId, time: newTime }]);
        toast({
            title: i18n.t('reminders.toast.addedTitle'),
            description: i18n.t('reminders.toast.addedDescription', { time: '9:00 AM'}),
        });
    }
  };

  const handleUpdateReminder = (medicationId: string) => {
    if (i18n) {
        toast({
            title: i18n.t('reminders.toast.updatedTitle'),
            description: i18n.t('reminders.toast.updatedDescription', {
                medicationName: userMedications.find(m=>m.id === medicationId)?.genericName || ''
            }),
        });
    }
  }


  const getReminderTime = (medicationId: string) => {
    return reminders.find(r => r.medicationId === medicationId)?.time;
  };

  if (!i18n) {
    return <LoadingSkeleton />;
  }

  const { t } = i18n;

  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl font-headline text-foreground">
          {t('reminders.title')}
        </h1>
      </div>
      <Card className="mt-4">
        <CardHeader>
            <CardTitle>{t('reminders.cardTitle')}</CardTitle>
            <CardDescription>{t('reminders.cardDescription')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            {userMedications.map(med => {
                const reminderTime = getReminderTime(med.id);
                return (
                    <div key={med.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-lg bg-secondary gap-4">
                        <div className="flex items-center gap-4">
                            <Pill className="h-6 w-6 text-primary"/>
                            <div>
                                <h3 className="font-semibold text-foreground">{med.genericName}</h3>
                                <p className="text-sm text-muted-foreground">{med.brandNames.join(', ')}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            {reminderTime ? (
                                <>
                                    <Input 
                                        type="time" 
                                        value={reminderTime}
                                        onChange={(e) => handleTimeChange(med.id, e.target.value)}
                                        className="w-full sm:w-auto"
                                    />
                                    <Button onClick={() => handleUpdateReminder(med.id)}>{t('reminders.updateButton')}</Button>
                                </>
                            ) : (
                                <Button variant="outline" className="w-full sm:w-auto" onClick={() => handleSetReminder(med.id)}>
                                    <PlusCircle className="mr-2 h-4 w-4"/>
                                    {t('reminders.addButton')}
                                </Button>
                            )}
                        </div>
                    </div>
                )
            })}
             {userMedications.length === 0 && (
                 <div className="flex flex-col items-center justify-center text-center py-12">
                    <BellRing className="h-12 w-12 text-muted-foreground" />
                    <h3 className="text-xl font-bold tracking-tight font-headline text-foreground mt-4">
                        {t('reminders.empty.title')}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-2">
                        {t('reminders.empty.description')}
                    </p>
                    <Button className="mt-4" asChild>
                        <Link href={`/${locale}/medications`}>
                            {t('reminders.empty.addButton')}
                        </Link>
                    </Button>
                 </div>
            )}
        </CardContent>
      </Card>
    </>
  );
}
