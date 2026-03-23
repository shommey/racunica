import Link from "next/link";
import Image from "next/image";
import {
  QrCode,
  BarChart3,
  CheckCircle,
  Smartphone,
  CreditCard,
  PieChart,
  Bell,
  Search,
  ChevronRight,
  Play,
} from "lucide-react";
import { env } from "@/env";
import { DemoErrorToast } from "@/components/demo-error-toast";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FEATURE_CARD_CLASS =
  "group relative overflow-hidden border border-white/30 bg-white/70 shadow-xl shadow-black/5 backdrop-blur-lg transition-all duration-500 hover:-translate-y-1 hover:border-white/50 hover:bg-white/80 hover:shadow-2xl hover:shadow-black/10 dark:border-slate-700/30 dark:bg-slate-900/70 dark:shadow-black/20 dark:hover:border-slate-600/50 dark:hover:bg-slate-900/80 dark:hover:shadow-black/30";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const isDemoEnabled = env.ENABLE_DEMO_ACCOUNT === "true";
  const { error } = await searchParams;
  return (
    <main className="relative min-h-screen overflow-hidden">
      {error === "demo-unavailable" && <DemoErrorToast />}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-blue-950/30"></div>

      <div
        className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]"
        style={{
          backgroundImage: `radial-gradient(circle at 25px 25px, hsl(var(--primary)) 2px, transparent 2px)`,
          backgroundSize: "50px 50px",
        }}
      ></div>

      <div className="bg-gradient-radial from-primary/10 via-primary/5 absolute top-20 right-20 h-72 w-72 animate-pulse rounded-full to-transparent blur-xl"></div>
      <div className="bg-gradient-radial absolute bottom-40 left-10 h-96 w-96 animate-pulse rounded-full from-blue-400/8 via-purple-400/4 to-transparent blur-2xl delay-1000"></div>
      <div className="bg-gradient-radial via-primary/3 absolute top-1/2 left-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 transform rounded-full from-transparent to-transparent blur-3xl"></div>

      <div className="relative container mx-auto px-4 py-24 lg:py-32">
        <div className="grid min-h-[80vh] items-center gap-20 lg:min-h-[70vh] lg:grid-cols-2">
          <div className="space-y-10">
            <div className="text-center lg:text-left">
              <h1 className="text-foreground mb-6 text-5xl leading-[1.1] font-bold md:text-7xl lg:text-8xl">
                Računi
                <span className="from-primary bg-gradient-to-r to-blue-600 bg-clip-text text-transparent">
                  ca
                </span>
              </h1>

              <p className="mb-6 text-2xl leading-[1.3] font-light text-slate-600 md:text-3xl dark:text-slate-300">
                Zaboravi na neplaćene račune
              </p>

              <p className="mb-10 max-w-2xl text-lg leading-relaxed text-slate-500 md:text-xl dark:text-slate-400">
                Skeniraj NBS IPS QR kod sa računa i sačuvaj. Kopiraj podatke
                direktno u e-Banking, prati troškove i dobijaj obaveštenja za
                neplaćene račune.
              </p>
            </div>

            <div className="space-y-5">
              <div className="group flex items-center gap-4">
                <div className="from-primary to-primary/80 shadow-primary/25 group-hover:shadow-primary/30 flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br shadow-lg transition-all duration-300 group-hover:shadow-xl">
                  <BarChart3 className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="mb-1 text-lg font-semibold text-slate-800 dark:text-slate-200">
                    Kontroliši troškove
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    Vidi gde odlazi novac i uštedi na mesečnim troškovima
                  </p>
                </div>
              </div>

              <div className="group flex items-center gap-4">
                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/25 transition-all duration-300 group-hover:shadow-xl group-hover:shadow-emerald-500/30">
                  <Bell className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="mb-1 text-lg font-semibold text-slate-800 dark:text-slate-200">
                    Pametna obaveštenja
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    Automatski podsetnici za dospele račune
                  </p>
                </div>
              </div>

              <div className="group flex items-center gap-4">
                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg shadow-blue-500/25 transition-all duration-300 group-hover:shadow-xl group-hover:shadow-blue-500/30">
                  <QrCode className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="mb-1 text-lg font-semibold text-slate-800 dark:text-slate-200">
                    Brzo skeniranje
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    Skeniraj QR kod sa računa za sekund
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-center gap-4 pt-4 sm:flex-row lg:justify-start">
              <Link href="/api/auth/signin">
                <Button
                  size="lg"
                  className="bg-primary hover:bg-primary/90 shadow-primary/25 hover:shadow-primary/30 transform border-0 px-12 py-7 text-lg font-medium shadow-xl transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl"
                >
                  Registruj se
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              {isDemoEnabled && (
                <Link href="/api/demo-login">
                  <Button
                    size="lg"
                    variant="outline"
                    className="px-12 py-7 text-lg font-medium transition-all duration-300 hover:scale-[1.02]"
                  >
                    <Play className="mr-2 h-5 w-5" />
                    Isprobaj demo
                  </Button>
                </Link>
              )}
            </div>
          </div>

          <div className="flex justify-center lg:justify-end lg:pl-8">
            <div className="group relative">
              <div className="absolute inset-0 block dark:hidden">
                <div className="from-primary/30 absolute inset-0 bg-gradient-to-r via-blue-500/25 to-purple-500/30 blur-3xl transition-all duration-500 group-hover:blur-2xl"></div>
                <div className="from-primary/20 absolute inset-0 bg-gradient-to-br to-transparent blur-2xl"></div>
              </div>

              <div className="absolute inset-0 hidden dark:block">
                <div className="from-primary/25 absolute inset-0 bg-gradient-to-r via-blue-500/20 to-purple-500/25 blur-3xl transition-all duration-500 group-hover:blur-2xl"></div>
              </div>

              <div className="relative">
                <Image
                  src="/assets/img/s24u-app-light.png"
                  alt="Računica app na Samsung Galaxy S24 Ultra - svetli režim"
                  width={500}
                  height={1000}
                  className="block h-auto w-96 transform transition-all duration-500 group-hover:scale-[1.02] md:w-[420px] dark:hidden"
                  priority
                />

                <Image
                  src="/assets/img/s24u-app-dark.png"
                  alt="Računica app na Samsung Galaxy S24 Ultra - tamni režim"
                  width={500}
                  height={1000}
                  className="hidden h-auto w-96 transform transition-all duration-500 group-hover:scale-[1.02] md:w-[420px] dark:block"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        id="kako-funkcionise"
        className="relative bg-white py-20 dark:bg-slate-950"
      >
        <div className="container mx-auto px-4">
          <div className="mb-16 text-center">
            <h2 className="text-foreground mb-6 text-4xl font-bold md:text-5xl">
              Kako funkcioniše?
            </h2>
            <p className="text-muted-foreground mx-auto max-w-2xl text-xl">
              Tri jednostavna koraka do potpune kontrole nad tvojim računima
            </p>
          </div>

          <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-3">
            <div className="text-center">
              <div className="relative mb-8 inline-block">
                <div className="relative rounded-2xl bg-amber-500 p-6 shadow-lg">
                  <QrCode className="mx-auto h-12 w-12 text-white" />
                </div>
                <div className="absolute -top-4 -right-4 flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-lg font-bold text-white dark:bg-white dark:text-slate-900">
                  1
                </div>
              </div>
              <h3 className="mb-4 text-2xl font-bold text-slate-900 dark:text-white">
                Skeniraj račun
              </h3>
              <p className="leading-relaxed text-slate-600 dark:text-slate-400">
                Kamerom skeniraj NBS IPS QR kod sa računa. Aplikacija automatski
                prepoznaje sve potrebne informacije.
              </p>
            </div>

            <div className="text-center">
              <div className="relative mb-8 inline-block">
                <div className="relative rounded-2xl bg-blue-500 p-6 shadow-lg">
                  <CheckCircle className="mx-auto h-12 w-12 text-white" />
                </div>
                <div className="absolute -top-4 -right-4 flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-lg font-bold text-white dark:bg-white dark:text-slate-900">
                  2
                </div>
              </div>
              <h3 className="mb-4 text-2xl font-bold text-slate-900 dark:text-white">
                Proveri podatke
              </h3>
              <p className="leading-relaxed text-slate-600 dark:text-slate-400">
                Pregledaj i potvrdi automatski učitane informacije. Dodaj
                dodatne detalje ili napomene po potrebi.
              </p>
            </div>

            <div className="text-center">
              <div className="relative mb-8 inline-block">
                <div className="bg-primary relative rounded-2xl p-6 shadow-lg">
                  <PieChart className="mx-auto h-12 w-12 text-white" />
                </div>
                <div className="absolute -top-4 -right-4 flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-lg font-bold text-white dark:bg-white dark:text-slate-900">
                  3
                </div>
              </div>
              <h3 className="mb-4 text-2xl font-bold text-slate-900 dark:text-white">
                Prati i plati
              </h3>
              <p className="leading-relaxed text-slate-600 dark:text-slate-400">
                Račun je sačuvan. Prati rokove plaćanja, analiziraj troškove i
                plati jednostavnim kopiranjem podataka.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div id="funkcije" className="relative overflow-hidden py-20">
        <div className="absolute inset-0"></div>

        <div className="from-primary/20 absolute top-20 left-10 h-64 w-64 rounded-full bg-gradient-to-br to-blue-500/15 blur-2xl"></div>
        <div className="absolute right-10 bottom-20 h-80 w-80 rounded-full bg-gradient-to-br from-indigo-400/20 to-purple-500/15 blur-2xl"></div>

        <div className="bg-primary/10 absolute top-32 right-1/4 h-16 w-16 rotate-45 animate-pulse rounded-2xl"></div>
        <div className="absolute bottom-40 left-1/4 h-12 w-12 animate-pulse rounded-full bg-blue-500/15 delay-1000"></div>
        <div className="absolute top-1/2 right-1/3 h-20 w-20 rotate-12 animate-pulse rounded-3xl bg-indigo-400/10 delay-2000"></div>

        <div
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]"
          style={{
            backgroundImage: `linear-gradient(90deg, hsl(var(--primary)/0.1) 1px, transparent 1px), linear-gradient(180deg, hsl(var(--primary)/0.1) 1px, transparent 1px)`,
            backgroundSize: "60px 60px",
          }}
        ></div>

        <div className="relative container mx-auto px-4">
          <div className="mb-16 text-center">
            <h2 className="text-foreground mb-6 text-4xl font-bold md:text-5xl">
              Sve što ti treba
            </h2>
            <p className="text-muted-foreground mx-auto max-w-3xl text-xl">
              Kompletan sistem za čuvanje računa i praćenje troškova
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            <Card className={FEATURE_CARD_CLASS}>
              <CardHeader>
                <div className="from-primary mb-4 w-fit rounded-2xl bg-gradient-to-br to-emerald-600 p-4 shadow-lg transition-transform duration-300 group-hover:scale-105">
                  <QrCode className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl">NBS IPS QR skener</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base leading-relaxed">
                  Skoro svi računi za komunalije, struju, vodu, grejanje,
                  telefon i internet imaju NBS IPS QR kod. Aplikacija podržava
                  sve račune, čita kodove i čuva informacije za plaćanje.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className={FEATURE_CARD_CLASS}>
              <CardHeader>
                <div className="mb-4 w-fit rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 p-4 shadow-lg transition-transform duration-300 group-hover:scale-105">
                  <BarChart3 className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl">Analiza troškova</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base leading-relaxed">
                  Detaljni uvid u mesečne i godišnje troškove. Grafički prikazi,
                  kategorizacija računa i pregled kretanja troškova. Lako ćeš
                  primetiti gde troškovi rastu.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className={FEATURE_CARD_CLASS}>
              <CardHeader>
                <div className="from-accent mb-4 w-fit rounded-2xl bg-gradient-to-br to-orange-600 p-4 shadow-lg transition-transform duration-300 group-hover:scale-105">
                  <Bell className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl">Podsetnici</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base leading-relaxed">
                  Nema više zaboravljenih računa. Aplikacija ti šalje
                  obaveštenja pre isteka roka plaćanja ili mesečne podsetnike
                  kada ti odgovara.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className={FEATURE_CARD_CLASS}>
              <CardHeader>
                <div className="from-primary mb-4 w-fit rounded-2xl bg-gradient-to-br to-emerald-700 p-4 shadow-lg transition-transform duration-300 group-hover:scale-105">
                  <Smartphone className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl">Mobilno iskustvo</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base leading-relaxed">
                  PWA aplikacija optimizovana za Android i iOS, radi kao obična
                  mobilna aplikacija. Dodaj na početni ekran i ponašaće se kao
                  obična aplikacija.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className={FEATURE_CARD_CLASS}>
              <CardHeader>
                <div className="mb-4 w-fit rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 p-4 shadow-lg transition-transform duration-300 group-hover:scale-105">
                  <Search className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl">Napredna pretraga</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base leading-relaxed">
                  Brzo pronađi bilo koji račun pomoću pretrage po datumu,
                  kategoriji ili primaocu plaćanja.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className={FEATURE_CARD_CLASS}>
              <CardHeader>
                <div className="from-accent mb-4 w-fit rounded-2xl bg-gradient-to-br to-orange-600 p-4 shadow-lg transition-transform duration-300 group-hover:scale-105">
                  <CreditCard className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl">Lako plaćanje</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base leading-relaxed">
                  Jednostavno kopiraj sve potrebne podatke za plaćanje u e-Bank
                  ili m-Bank aplikaciju. Plati sve račune bez kucanja i grešaka.
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <div
        id="aplikacija"
        className="relative bg-slate-50 py-24 dark:bg-slate-900"
      >
        <div className="container mx-auto px-4">
          <div className="mb-20 text-center">
            <h2 className="mb-6 text-4xl font-bold text-slate-900 md:text-5xl dark:text-white">
              Jednostavno za korišćenje
            </h2>
            <p className="mx-auto max-w-2xl text-xl leading-relaxed text-slate-600 dark:text-slate-300">
              Moderni, intuitivan interfejs koji odmah razumeš kako da koristiš
            </p>
          </div>

          <div className="mx-auto max-w-7xl">
            <div className="grid items-end gap-12 md:grid-cols-3">
              <div className="group flex flex-col items-center">
                <div className="relative mb-6 transform transition-all duration-500 group-hover:scale-105">
                  <div className="from-primary/20 absolute inset-0 scale-110 transform rounded-3xl bg-gradient-to-br to-emerald-600/20 blur-2xl"></div>

                  <Image
                    src="/assets/img/qr-scan-light.png"
                    alt="QR Scanner interfejs - Računica aplikacija"
                    width={280}
                    height={497}
                    className="relative rounded-3xl"
                    priority
                  />
                </div>
                <h4 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">
                  NBS IPS QR Scanner
                </h4>
                <p className="text-center text-sm text-slate-600 dark:text-slate-400">
                  Brzo skeniranje NBS IPS QR kodova
                </p>
              </div>

              <div className="group flex flex-col items-center md:-mt-8">
                <div className="relative mb-6 transform transition-all duration-500 group-hover:scale-105">
                  <div className="from-secondary/20 absolute inset-0 scale-110 transform rounded-3xl bg-gradient-to-br to-blue-600/20 blur-2xl"></div>

                  <Image
                    src="/assets/img/bill-details-light.png"
                    alt="Detalji računa - Računica aplikacija"
                    width={280}
                    height={497}
                    className="relative rounded-3xl"
                  />
                </div>
                <h4 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">
                  Detalji računa
                </h4>
                <p className="text-center text-sm text-slate-600 dark:text-slate-400">
                  Kompletan pregled informacija o računu
                </p>
              </div>

              <div className="group flex flex-col items-center">
                <div className="relative mb-6 transform transition-all duration-500 group-hover:scale-105">
                  <div className="from-accent/20 absolute inset-0 scale-110 transform rounded-3xl bg-gradient-to-br to-orange-600/20 blur-2xl"></div>

                  <Image
                    src="/assets/img/stats-light.png"
                    alt="Statistike i analitika - Računica aplikacija"
                    width={280}
                    height={497}
                    className="relative rounded-3xl"
                  />
                </div>
                <h4 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">
                  Statistike
                </h4>
                <p className="text-center text-sm text-slate-600 dark:text-slate-400">
                  Analitika troškova i najveći računi
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        id="pitanja"
        className="relative bg-slate-50 py-20 dark:bg-slate-900"
      >
        <div className="container mx-auto max-w-4xl px-4">
          <div className="mb-16 text-center">
            <h2 className="mb-6 text-4xl font-bold text-slate-900 md:text-5xl dark:text-white">
              Često postavljana pitanja
            </h2>
            <p className="text-xl leading-relaxed text-slate-600 dark:text-slate-300">
              Odgovori na najčešća pitanja o aplikaciji
            </p>
          </div>

          <Accordion type="single" collapsible className="space-y-4">
            <AccordionItem
              value="item-1"
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <AccordionTrigger className="hover:text-primary px-6 py-4 text-left text-lg font-semibold text-slate-800 transition-colors dark:text-slate-200">
                Da li je aplikacija besplatna za korišćenje?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Da, Računica je potpuno besplatna za osnovne funkcije kao što su
                skeniranje QR kodova, čuvanje računa i osnovne statistike.
                Premium funkcije će biti dostupne u budućnosti.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem
              value="item-2"
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <AccordionTrigger className="hover:text-primary px-6 py-4 text-left text-lg font-semibold text-slate-800 transition-colors dark:text-slate-200">
                Koje račune mogu da skeniram?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Aplikacija podržava sve račune za komunalije, struju, vodu,
                grejanje, telefon, internet i drugo, koji imaju NBS IPS QR kod.
                To uključuje skoro sve račune u Srbiji.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem
              value="item-3"
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <AccordionTrigger className="hover:text-primary px-6 py-4 text-left text-lg font-semibold text-slate-800 transition-colors dark:text-slate-200">
                Da li su moji podaci bezbedni?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Tvoji podaci su vezani samo za tvoj nalog i samo ti im
                pristupaš. Administratorski pristup postoji, ali koristi se
                isključivo u posebnim slučajevima (npr. rešavanje tehničkog
                problema ili po zakonskoj obavezi).
              </AccordionContent>
            </AccordionItem>

            <AccordionItem
              value="item-4"
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <AccordionTrigger className="hover:text-primary px-6 py-4 text-left text-lg font-semibold text-slate-800 transition-colors dark:text-slate-200">
                Da li mogu da koristim aplikaciju na telefonu?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Da! Računica je PWA aplikacija optimizovana za mobilne uređaje.
                Možeš je instalirati na telefon kao običnu aplikaciju. QR
                skeniranje radi savršeno na Android i iOS uređajima.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem
              value="item-5"
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <AccordionTrigger className="hover:text-primary px-6 py-4 text-left text-lg font-semibold text-slate-800 transition-colors dark:text-slate-200">
                Kako da instaliram aplikaciju?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Na Android-u: Otvori sajt u Chrome ili Samsung internet, klikni
                &apos;Dodaj na početni ekran&apos;. <br />
                Na iPhone-u: Otvori sajt u Safari, klikni dugme
                &apos;Podeli&apos;, zatim &apos;Dodaj na početni ekran&apos;.{" "}
                <br />
                Na desktop-u: Klikni ikonicu &apos;instalacije&apos; u adresnoj
                liniji browsera.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem
              value="item-6"
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <AccordionTrigger className="hover:text-primary px-6 py-4 text-left text-lg font-semibold text-slate-800 transition-colors dark:text-slate-200">
                Šta ako ne mogu da skeniram QR kod?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Možeš uvek da uneseš podatke ručno. Aplikacija ima opciju za
                ručni unos svih potrebnih informacija o računu ako QR kod nije
                čitljiv ili se ne nalazi na računu.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem
              value="item-7"
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <AccordionTrigger className="hover:text-primary px-6 py-4 text-left text-lg font-semibold text-slate-800 transition-colors dark:text-slate-200">
                Koje podatke aplikacija čuva?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Aplikacija čuva sve što se nalazi na QR-u i neophodno je za
                plaćanje, što ponekad uključuje i podatke o platiocu. Kartice
                ili bilo koji drugi podaci koji nisu relevantni računu se ne
                čuvaju. Aplikacija apsolutno nema bilo kakav pristup bankovnom
                računu ili kartici niti je ikako povezana sa drugim
                aplikacijama.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem
              value="item-8"
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <AccordionTrigger className="hover:text-primary px-6 py-4 text-left text-lg font-semibold text-slate-800 transition-colors dark:text-slate-200">
                Da li mogu da obrišem skenirani račun?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Skenirane i ručno unete račune je moguće obrisati i dodavati
                ponovo. U slučaju da skeniraš isti račun dva puta, možeš ga lako
                obrisati.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem
              value="item-9"
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <AccordionTrigger className="hover:text-primary px-6 py-4 text-left text-lg font-semibold text-slate-800 transition-colors dark:text-slate-200">
                Da li se NBS IPS QR kod generiše za sve račune?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Ne. NBS IPS QR kod je generisan samo kod skeniranih računa.
                Regenerisanje NBS IPS QR koda se vrši korišćenjem originalno
                skeniranih podataka sa računa. <br /> Kako ručno uneti računi
                mogu sadržati eventualne greške ili neispravnosti, NBS IPS QR
                kod se ne generiše za ručno unete račune.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      <div className="from-primary relative overflow-hidden bg-gradient-to-br via-emerald-600 to-green-700 py-32 dark:from-emerald-700 dark:via-emerald-800 dark:to-green-900">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_50%)] dark:bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.05),transparent_50%)]"></div>

        <div className="absolute top-20 left-20 h-32 w-32 animate-pulse rounded-full bg-white/20 blur-xl"></div>
        <div className="absolute right-20 bottom-20 h-24 w-24 animate-pulse rounded-full bg-white/15 blur-lg delay-1000"></div>
        <div className="absolute top-1/2 left-1/4 h-16 w-16 animate-pulse rounded-full bg-white/10 blur-md delay-2000"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>

        <div className="relative container mx-auto px-4 text-center">
          <div className="mx-auto max-w-4xl">
            <h2 className="mb-8 text-4xl font-bold text-white md:text-6xl lg:text-7xl">
              Sredi račune, konačno.
            </h2>
            <p className="mb-6 text-xl leading-relaxed text-emerald-100 md:text-2xl lg:text-3xl">
              Organizuj sve račune na jednom mestu
            </p>
            <p className="mx-auto mb-12 max-w-2xl text-lg leading-relaxed text-emerald-200/90 lg:text-xl">
              Registruj se besplatno i skeniraj prvi račun za manje od minut.
              Nema troškova, bez obaveza.
            </p>

            <div className="flex flex-col items-center justify-center gap-6 sm:flex-row">
              <Link href="/api/auth/signin">
                <Button
                  size="lg"
                  className="hover:shadow-3xl transform rounded-2xl border-0 bg-white px-16 py-8 text-xl font-bold text-emerald-700 shadow-2xl shadow-black/20 transition-all duration-300 hover:scale-105 hover:bg-white/90 hover:text-emerald-800 hover:shadow-black/30"
                >
                  Registruj se
                  <ChevronRight className="ml-3 h-6 w-6" />
                </Button>
              </Link>
              {isDemoEnabled && (
                <Link href="/api/demo-login">
                  <Button
                    size="lg"
                    variant="outline"
                    className="transform rounded-2xl border-white/60 bg-transparent px-12 py-8 text-lg font-medium text-white transition-all duration-300 hover:scale-105 hover:bg-white/10 hover:text-white"
                  >
                    <Play className="mr-2 h-5 w-5" />
                    Isprobaj demo
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
