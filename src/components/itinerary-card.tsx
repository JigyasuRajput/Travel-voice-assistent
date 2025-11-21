import { ItinerarySuggestion } from "@/lib/ai";
import { SupportedLanguage } from "@/lib/i18n";
import { Shirt, Umbrella, MessageSquare } from "lucide-react";

interface ItineraryCardProps {
  suggestion: ItinerarySuggestion;
  language: SupportedLanguage;
}

export function ItineraryCard({ suggestion, language }: ItineraryCardProps) {
  const titles = {
    heading: language === "ja" ? "おすすめの服装" : "Recommended Outfit",
    mainClothing: language === "ja" ? "メイン服装" : "Main Clothing",
    accessories: language === "ja" ? "アクセサリー" : "Accessories",
    tips: language === "ja" ? "ヒント＆メモ" : "Tips & Notes",
  };

  return (
    <div className="w-full space-y-4 sm:space-y-6">
      <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 text-center px-4">{titles.heading}</h3>
      
      {/* Main Clothing */}
      <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-white to-blue-50/30 p-5 sm:p-6 shadow-md hover:shadow-lg transition-shadow">
        <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
            <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-600 shadow-md flex-shrink-0">
                <Shirt className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
            <h4 className="text-lg sm:text-xl font-bold text-slate-900">{titles.mainClothing}</h4>
        </div>
        <p className="text-slate-700 leading-relaxed text-sm sm:text-base">
            {suggestion.mainClothing}
        </p>
      </div>

      {/* Accessories */}
      <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-white to-green-50/30 p-5 sm:p-6 shadow-md hover:shadow-lg transition-shadow">
        <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
            <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-gradient-to-br from-green-500 to-green-600 shadow-md flex-shrink-0">
                <Umbrella className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
            <h4 className="text-lg sm:text-xl font-bold text-slate-900">{titles.accessories}</h4>
        </div>
        <p className="text-slate-700 leading-relaxed text-sm sm:text-base">
            {suggestion.accessories}
        </p>
      </div>

      {/* Tips */}
      <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-white to-orange-50/30 p-5 sm:p-6 shadow-md hover:shadow-lg transition-shadow">
        <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
            <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-orange-600 shadow-md flex-shrink-0">
                <MessageSquare className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
            <h4 className="text-lg sm:text-xl font-bold text-slate-900">{titles.tips}</h4>
        </div>
        <p className="text-slate-700 leading-relaxed text-sm sm:text-base">
            {suggestion.tips}
        </p>
      </div>
    </div>
  );
}

