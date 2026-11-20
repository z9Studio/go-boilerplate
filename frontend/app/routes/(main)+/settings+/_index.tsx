import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useI18n } from "@/context/I18nContext";
import { useSettingsStore } from "@/stores/settingsStore";
import { LanguageSection } from "./_components/LanguageSection";
import { ThemeSection } from "./_components/ThemeSection";

export async function clientLoader() {
  await useSettingsStore.getState().load();
  return null;
}

export default function SettingsRoute() {
  const { t } = useI18n();

  return (
    <Card className="max-w-md">
      <CardHeader>
        <CardTitle>
          <h1 className="text-xl">{t("Settings")}</h1>
        </CardTitle>
        <CardDescription>{t("Saved to your user config directory by the Go backend.")}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        <ThemeSection />
        <LanguageSection />
      </CardContent>
    </Card>
  );
}
