import { clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// admin.css에서 더한 Montage 글자 단계를 "글자 크기"로 알려 준다 (안 그러면 text-heading2를 글자색으로 착각해 잘못 합친다)
const twMerge = extendTailwindMerge({
  extend: { classGroups: { "font-size": [{ text: ["label2", "body2", "headline2", "heading2", "title3", "title2"] }] } },
});

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
