"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Bell, BellOff, TestTube, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

import { useSettings } from "@/hooks/use-settings";
import { useEffect } from "react";

export function NotificationSettings() {
  const {
    notificationSettings,
    updateNotificationSettings,
    pushState,
    enablePushNotifications,
    disablePushNotifications,
    sendTestNotification,
    isLoading,
    isUpdating,
    error,
  } = useSettings();

  const handleSettingChange = async (key: string, value: unknown) => {
    try {
      await updateNotificationSettings({ [key]: value });
      toast.success("Podešavanja obaveštenja su ažurirana");
    } catch {
      toast.error("Greška prilikom ažuriranja podešavanja");
    }
  };

  const handleEnablePushNotifications = async () => {
    try {
      await enablePushNotifications();
      await handleSettingChange("enablePushNotifications", true);
      toast.success("Obaveštenja su uključena za ovaj uređaj.");
    } catch {
      toast.error("Došlo je do neočekivane greške, pokušajte ponovo.");
    }
  };

  const handleDisablePushNotifications = async () => {
    try {
      await disablePushNotifications();
      await handleSettingChange("enablePushNotifications", false);
      toast.success("Obaveštenja su isključena za ovaj uređaj.");
    } catch {
      toast.error("Došlo je do neočekivane greške, pokušajte ponovo.");
    }
  };

  const handleSendTestNotification = async () => {
    try {
      await sendTestNotification(
        "Ovo je test notifikacija iz Računica aplikacije!",
      );
      toast.success("Test notifikacija je uspešno poslata!");
    } catch {
      toast.error("Greška prilikom slanja test notifikacije");
    }
  };

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notifikacije
          </CardTitle>
          <CardDescription>Učitavanje podešavanja...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-4 w-3/4 rounded bg-gray-200"></div>
            <div className="h-4 w-1/2 rounded bg-gray-200"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!pushState.isSupported) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BellOff className="h-5 w-5" />
            Obaveštenja nisu dostupna
          </CardTitle>
          <CardDescription>Vaš uređaj ne podržava obaveštenja.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-amber-600">
            <AlertTriangle className="h-4 w-4" />
            <span className="text-sm">Ažurirajte web browser.</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (pushState.permission === "denied" || pushState.permission === "default") {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Omogućite obaveštenja
          </CardTitle>
          <CardDescription>
            {pushState.permission === "denied"
              ? "Obaveštenja su onemogućena. Omogućite ih u podešavanjima browsera ili kliknite na dugme ispod."
              : "Da biste primali obaveštenja o računima, potrebno je da dozvolite obaveštenja."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-muted-foreground flex items-center gap-2">
            <Bell className="h-4 w-4" />
            <span className="text-sm">
              Obaveštenja će vam pomoći da se setite neplaćenih računa
            </span>
          </div>
          <Button
            onClick={async () => {
              try {
                const permission = await Notification.requestPermission();

                if (permission === "granted") {
                  toast.success("Dozvola za obaveštenja je odobrena!");
                } else if (permission === "denied") {
                  toast.error(
                    "Obaveštenja su odbijena. Omogućite ih u podešavanjima browsera.",
                  );
                } else {
                  toast.error("Dozvola za obaveštenja nije odobrena.");
                }
              } catch {
                toast.error("Greška prilikom zahteva za dozvolom obaveštenja.");
              }
            }}
            disabled={pushState.isLoading}
            className="w-full"
          >
            <Bell className="mr-2 h-4 w-4" />
            Dozvoli obaveštenja
          </Button>

          {pushState.permission === "denied" && (
            <div className="bg-muted rounded-md p-3">
              <p className="text-muted-foreground text-sm">
                <strong>Napomena:</strong> Ako su obaveštenja blokirana, možda
                ćete morati da ih omogućite u podešavanjima browsera:
              </p>
              <ul className="text-muted-foreground mt-2 ml-4 space-y-1 text-xs">
                <li>
                  • Chrome: Kliknite na ikonu katanca pored adrese → Obaveštenja
                  → Dozvoli
                </li>
                <li>
                  • Firefox: Kliknite na štit → Dozvole → Obaveštenja → Dozvoli
                </li>
                <li>
                  • Safari: Safari → Podešavanja → Veb sajtovi → Obaveštenja
                </li>
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Podešavanja notifikacija
          </CardTitle>
          <CardDescription>
            Podešavanja obaveštenje za neplaćene račune
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="enable-push">Push notifikacije</Label>
              <p className="text-muted-foreground text-sm">
                Dobijajte obaveštenja čak i kada nije otvorena aplikacija
              </p>
              <Badge
                className="inline"
                variant={
                  pushState.permission === "granted" ? "default" : "secondary"
                }
              >
                {pushState.permission === "granted" ? "Dozvoljeno" : "Neodređeno"}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="enable-push"
                checked={
                  pushState.isSubscribed &&
                  notificationSettings.enablePushNotifications
                }
                onCheckedChange={async (checked) => {
                  if (checked) {
                    await handleEnablePushNotifications();
                  } else {
                    await handleDisablePushNotifications();
                  }
                }}
                disabled={pushState.isLoading || isUpdating}
              />
            </div>
          </div>

          {pushState.isSubscribed &&
            notificationSettings.enablePushNotifications && (
              <>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label htmlFor="bill-reminders">
                      Podsetnik pre dospeća
                    </Label>
                    <p className="text-muted-foreground text-sm">
                      Dobijajte podsetke za račune koji uskoro dospeju
                    </p>
                  </div>
                  <Switch
                    id="bill-reminders"
                    checked={notificationSettings.enableBillReminders}
                    onCheckedChange={(checked) =>
                      handleSettingChange("enableBillReminders", checked)
                    }
                    disabled={isUpdating}
                  />
                </div>
                {notificationSettings.enableBillReminders && (
                  <div className="space-y-2">
                    <Label>Koliko dana unapred</Label>
                    <Select
                      value={notificationSettings.billReminderDays.toString()}
                      onValueChange={(value) =>
                        handleSettingChange("billReminderDays", parseInt(value))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 dan ranije</SelectItem>
                        <SelectItem value="2">2 dana ranije</SelectItem>
                        <SelectItem value="3">3 dana ranije</SelectItem>
                        <SelectItem value="5">5 dana ranije</SelectItem>
                        <SelectItem value="7">7 dana ranije</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-muted-foreground text-sm">
                      Koliko dana pre dospeća računa da dobijete podsetnik
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label htmlFor="monthly-reminders">Mesečni podsetnik</Label>
                    <p className="text-muted-foreground text-sm">
                      Dobijajte obaveštenje jednom mesečno za sve neplaćene
                      račune
                    </p>
                  </div>
                  <Switch
                    id="monthly-reminders"
                    checked={notificationSettings.monthlyReminders}
                    onCheckedChange={(checked) =>
                      handleSettingChange("monthlyReminders", checked)
                    }
                    disabled={isUpdating}
                  />
                </div>

                {notificationSettings.monthlyReminders && (
                  <div className="space-y-2">
                    <Label>Dan u mesecu za podsetnik</Label>
                    <Select
                      value={
                        notificationSettings.notifyAtMonthDay?.toString() ?? ""
                      }
                      onValueChange={(value) =>
                        handleSettingChange(
                          "notifyAtMonthDay",
                          value === "" ? null : parseInt(value),
                        )
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Dan u mesecu" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1. dan u mesecu</SelectItem>
                        <SelectItem value="5">5. dan u mesecu</SelectItem>
                        <SelectItem value="10">10. dan u mesecu</SelectItem>
                        <SelectItem value="15" defaultChecked>
                          15. dan u mesecu
                        </SelectItem>
                        <SelectItem value="20">20. dan u mesecu</SelectItem>
                        <SelectItem value="25">25. dan u mesecu</SelectItem>
                        <SelectItem value="28">28. dan u mesecu</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-muted-foreground text-sm">
                      Izaberite specifičan dan u mesecu ili ostavite prazno za
                      bilo koji dan
                    </p>
                  </div>
                )}

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Test notifikacija</Label>
                    <p className="text-muted-foreground text-sm">
                      Pošaljite test notifikaciju da proverite da li sve radi
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSendTestNotification}
                    disabled={isUpdating || !pushState.isSubscribed}
                  >
                    <TestTube className="mr-2 h-4 w-4" />
                    Pošalji test
                  </Button>
                </div>
              </>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
