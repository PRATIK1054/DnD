
'use client';

import { usePathname, useRouter } from 'next/navigation';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from '../ui/label';

const languages = [
    { value: 'en', label: 'English' },
    { value: 'hi', label: 'हिन्दी' },
    { value: 'mr', label: 'मराठी' },
    { value: 'ta', label: 'தமிழ்' },
    { value: 'te', label: 'తెలుగు' },
    { value: 'kn', label: 'ಕನ್ನಡ' },
    { value: 'pa', label: 'ਪੰਜਾਬੀ' },
    { value: 'bn', label: 'বাংলা' },
    { value: 'gu', label: 'ગુજરાતી' },
    { value: 'ml', label: 'മലയാളം' },
    { value: 'or', label: 'ଓଡିଆ' },
    { value: 'as', label: 'অসমীয়া' },
];

export default function LanguageSwitcher({ label }: { label: string }) {
    const router = useRouter();
    const pathname = usePathname();
    const currentLocale = pathname.split('/')[1] || 'en';

    const handleValueChange = (newLocale: string) => {
        const segments = pathname.split('/');
        segments[1] = newLocale;
        const newPath = segments.join('/');
        router.push(newPath);
    };

    return (
        <div className="space-y-2">
            <Label className="text-muted-foreground px-3">{label}</Label>
            <Select onValueChange={handleValueChange} defaultValue={currentLocale}>
                <SelectTrigger className="w-full">
                    <SelectValue placeholder={label} />
                </SelectTrigger>
                <SelectContent>
                    {languages.map(lang => (
                        <SelectItem key={lang.value} value={lang.value}>{lang.label}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}
