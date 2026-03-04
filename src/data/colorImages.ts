// Pre-rendered color variant images per model
import boxlifeWhite from "@/assets/colors/boxlife-white.png";
import boxlifeSilver from "@/assets/colors/boxlife-silver.png";
import boxlifeAnthracite from "@/assets/colors/boxlife-anthracite.png";
import boxlifeBlue from "@/assets/colors/boxlife-blue.png";
import boxlifeGreen from "@/assets/colors/boxlife-green.png";
import boxlifeBeige from "@/assets/colors/boxlife-beige.png";
import boxlifeBlack from "@/assets/colors/boxlife-black.png";
import boxlifeTerracotta from "@/assets/colors/boxlife-terracotta.png";

import platinumWhite from "@/assets/colors/platinum-white.png";
import platinumSilver from "@/assets/colors/platinum-silver.png";
import platinumAnthracite from "@/assets/colors/platinum-anthracite.png";
import platinumBlue from "@/assets/colors/platinum-blue.png";
import platinumGreen from "@/assets/colors/platinum-green.png";
import platinumBeige from "@/assets/colors/platinum-beige.png";
import platinumBlack from "@/assets/colors/platinum-black.png";
import platinumTerracotta from "@/assets/colors/platinum-terracotta.png";

import boxtimeWhite from "@/assets/colors/boxtime-white.png";
import boxtimeSilver from "@/assets/colors/boxtime-silver.png";
import boxtimeAnthracite from "@/assets/colors/boxtime-anthracite.png";
import boxtimeBlue from "@/assets/colors/boxtime-blue.png";
import boxtimeGreen from "@/assets/colors/boxtime-green.png";
import boxtimeBeige from "@/assets/colors/boxtime-beige.png";
import boxtimeBlack from "@/assets/colors/boxtime-black.png";
import boxtimeTerracotta from "@/assets/colors/boxtime-terracotta.png";

import tourerWhite from "@/assets/colors/tourer-white.png";
import tourerSilver from "@/assets/colors/tourer-silver.png";
import tourerAnthracite from "@/assets/colors/tourer-anthracite.png";
import tourerBlue from "@/assets/colors/tourer-blue.png";
import tourerGreen from "@/assets/colors/tourer-green.png";
import tourerBeige from "@/assets/colors/tourer-beige.png";
import tourerBlack from "@/assets/colors/tourer-black.png";
import tourerTerracotta from "@/assets/colors/tourer-terracotta.png";

// modelId -> colorId -> image path
export const colorImages: Record<string, Record<string, string>> = {
  "vanlife-540": {
    c1: boxlifeWhite,
    c2: boxlifeSilver,
    c3: boxlifeAnthracite,
    c4: boxlifeBlue,
    c5: boxlifeGreen,
    c6: boxlifeBeige,
    c7: boxlifeBlack,
    c8: boxlifeTerracotta,
  },
  "vanlife-600": {
    c1: platinumWhite,
    c2: platinumSilver,
    c3: platinumAnthracite,
    c4: platinumBlue,
    c5: platinumGreen,
    c6: platinumBeige,
    c7: platinumBlack,
    c8: platinumTerracotta,
  },
  "vantime-640": {
    c1: boxtimeWhite,
    c2: boxtimeSilver,
    c3: boxtimeAnthracite,
    c4: boxtimeBlue,
    c5: boxtimeGreen,
    c6: boxtimeBeige,
    c7: boxtimeBlack,
    c8: boxtimeTerracotta,
  },
  "tourer-590": {
    c1: tourerWhite,
    c2: tourerSilver,
    c3: tourerAnthracite,
    c4: tourerBlue,
    c5: tourerGreen,
    c6: tourerBeige,
    c7: tourerBlack,
    c8: tourerTerracotta,
  },
};

export function getColorImage(modelId: string, colorId: string): string | undefined {
  return colorImages[modelId]?.[colorId];
}
