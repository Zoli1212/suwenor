import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Play, Flame, Droplets, Zap, Wind, Car, Shield, Wrench } from "lucide-react";
import type { RentalVehicle } from "@/data/rentalMockData";

import tutBasics from "@/assets/renter/tut-basics.jpg";
import tutHeating from "@/assets/renter/tut-heating.jpg";
import tutWater from "@/assets/renter/tut-water.jpg";
import tutElectric from "@/assets/renter/tut-electric.jpg";
import tutClimate from "@/assets/renter/tut-climate.jpg";
import tutSafety from "@/assets/renter/tut-safety.jpg";
import tutReturn from "@/assets/renter/tut-return.jpg";

interface Props {
  vehicle: RentalVehicle;
}

const TUTORIAL_CATEGORIES = [
  {
    id: "basics",
    title: "Alapok",
    icon: Car,
    color: "bg-blue-100 text-blue-700",
    image: tutBasics,
    videos: [
      { title: "Indulás előtti teendők", duration: "3:45", description: "Jármű indítása, tükrök beállítása, biztonsági ellenőrzés" },
      { title: "Vezetési tanácsok", duration: "5:20", description: "Kanyarodás, tolatás, parkolás lakóautóval" },
      { title: "Felállítás kempingben", duration: "4:10", description: "Szintezés, támasztóláb, csatlakozók" },
    ],
  },
  {
    id: "heating",
    title: "Fűtés & Gáz",
    icon: Flame,
    color: "bg-orange-100 text-orange-700",
    image: tutHeating,
    videos: [
      { title: "Fűtés kezelése", duration: "2:30", description: "Truma fűtés bekapcsolása, hőfok beállítása" },
      { title: "Gázpalack csere", duration: "3:00", description: "Biztonságos gázpalack csere lépésről lépésre" },
      { title: "Melegvíz készítés", duration: "2:15", description: "Bojler használata, várakozási idő" },
    ],
  },
  {
    id: "water",
    title: "Víz rendszer",
    icon: Droplets,
    color: "bg-cyan-100 text-cyan-700",
    image: tutWater,
    videos: [
      { title: "Tisztavíz feltöltés", duration: "2:00", description: "Víztartály feltöltése, vízszivattyú" },
      { title: "Szürkevíz ürítés", duration: "1:45", description: "Szennyvíz tartály ürítése" },
      { title: "WC használata", duration: "3:15", description: "Kazettás WC kezelése, vegyszer használat" },
    ],
  },
  {
    id: "electric",
    title: "Elektromos rendszer",
    icon: Zap,
    color: "bg-yellow-100 text-yellow-700",
    image: tutElectric,
    videos: [
      { title: "230V csatlakozás", duration: "2:00", description: "Külső áram csatlakoztatása kempingben" },
      { title: "12V rendszer", duration: "2:30", description: "Akkumulátor, töltés, fogyasztók" },
      { title: "Napelem (ha van)", duration: "1:45", description: "Napelemes rendszer figyelése" },
    ],
  },
  {
    id: "climate",
    title: "Szellőzés & Klíma",
    icon: Wind,
    color: "bg-green-100 text-green-700",
    image: tutClimate,
    videos: [
      { title: "Tetőablakok kezelése", duration: "1:30", description: "Szellőzők nyitása, zárása" },
      { title: "Napellenző kihúzása", duration: "2:00", description: "Markíz biztonságos használata" },
    ],
  },
  {
    id: "safety",
    title: "Biztonság",
    icon: Shield,
    color: "bg-red-100 text-red-700",
    image: tutSafety,
    videos: [
      { title: "Tűzoltó készülék", duration: "1:00", description: "Elhelyezkedés és használat" },
      { title: "Gázszivárgás teendők", duration: "2:00", description: "Mit tegyünk gázszivárgás esetén" },
      { title: "Vészhelyzeti számok", duration: "1:00", description: "Fontos telefonszámok és teendők" },
    ],
  },
  {
    id: "maintenance",
    title: "Visszaadás",
    icon: Wrench,
    color: "bg-purple-100 text-purple-700",
    image: tutReturn,
    videos: [
      { title: "Visszaadási checklist", duration: "3:00", description: "Takarítás, tankolás, ürítések" },
      { title: "Tartozékok ellenőrzése", duration: "2:00", description: "Minden a helyén van?" },
    ],
  },
];

export default function RenterTutorials({ vehicle }: Props) {
  return (
    <div className="space-y-4 mt-3">
      <p className="text-sm text-muted-foreground">
        Nézd meg a videókat a <strong>{vehicle.name}</strong> kezeléséhez 👇
      </p>

      {TUTORIAL_CATEGORIES.map((cat) => (
        <div key={cat.id}>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className={cat.color}>
              <cat.icon size={14} className="mr-1" />
              {cat.title}
            </Badge>
          </div>
          <div className="space-y-2">
            {cat.videos.map((video, i) => (
              <Card key={i} className="hover:shadow-md transition-shadow cursor-pointer active:scale-[0.98]">
                <CardContent className="p-3 flex items-center gap-3">
                  <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 relative">
                    <img src={cat.image} alt={cat.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                      <Play size={18} className="text-white fill-white" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{video.title}</p>
                    <p className="text-xs text-muted-foreground truncate">{video.description}</p>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">{video.duration}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
