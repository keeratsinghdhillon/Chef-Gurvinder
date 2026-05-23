export type GalleryImage = {
  id: string;
  src: string;
  tags: string[];
  addedAt: number;
};

export type Enquiry = {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  submittedAt: number;
};

import food1 from "@assets/WhatsApp_Image_2026-05-23_at_15.52.18_1779540403791.jpeg";
import food2 from "@assets/WhatsApp_Image_2026-05-23_at_15.52.19_1779540403792.jpeg";
import food3 from "@assets/WhatsApp_Image_2026-05-23_at_15.52.20_1779540403794.jpeg";
import food4 from "@assets/WhatsApp_Image_2026-05-23_at_15.52.23_(1)_1779540403795.jpeg";
import food5 from "@assets/WhatsApp_Image_2026-05-23_at_15.52.23_1779540403798.jpeg";
import food6 from "@assets/WhatsApp_Image_2026-05-23_at_15.52.24_(1)_1779540403799.jpeg";
import food7 from "@assets/WhatsApp_Image_2026-05-23_at_15.52.24_(2)_1779540403800.jpeg";
import food8 from "@assets/WhatsApp_Image_2026-05-23_at_15.52.24_1779540403801.jpeg";
import food9 from "@assets/WhatsApp_Image_2026-05-23_at_15.52.25_(1)_1779540403801.jpeg";
import food10 from "@assets/WhatsApp_Image_2026-05-23_at_15.52.25_1779540403802.jpeg";
import food11 from "@assets/WhatsApp_Image_2026-05-23_at_15.52.26_1779540403802.jpeg";
import food12 from "@assets/WhatsApp_Image_2026-05-23_at_15.52.27_1779540403803.jpeg";
import food13 from "@assets/WhatsApp_Image_2026-05-23_at_15.52.28_1779540403803.jpeg";
import food14 from "@assets/WhatsApp_Image_2026-05-23_at_15.52.30_(1)_1779540403804.jpeg";
import food15 from "@assets/WhatsApp_Image_2026-05-23_at_15.52.30_1779540403804.jpeg";
import food16 from "@assets/WhatsApp_Image_2026-05-23_at_15.52.31_(1)_1779540403805.jpeg";

const DEFAULT_GALLERY: GalleryImage[] = [
  { id: "f1", src: food1, tags: ["Plating Style"], addedAt: Date.now() },
  { id: "f2", src: food2, tags: ["Vibrant Hues"], addedAt: Date.now() },
  { id: "f3", src: food3, tags: ["Textures"], addedAt: Date.now() },
  { id: "f4", src: food4, tags: ["Textures"], addedAt: Date.now() },
  { id: "f5", src: food5, tags: ["Plating Style"], addedAt: Date.now() },
  { id: "f6", src: food6, tags: ["Plating Style"], addedAt: Date.now() },
  { id: "f7", src: food7, tags: ["Textures"], addedAt: Date.now() },
  { id: "f8", src: food8, tags: ["Plating Style"], addedAt: Date.now() },
  { id: "f9", src: food9, tags: ["Textures"], addedAt: Date.now() },
  { id: "f10", src: food10, tags: ["Textures"], addedAt: Date.now() },
  { id: "f11", src: food11, tags: ["Textures"], addedAt: Date.now() },
  { id: "f12", src: food12, tags: ["Plating Style"], addedAt: Date.now() },
  { id: "f13", src: food13, tags: ["Plating Style"], addedAt: Date.now() },
  { id: "f14", src: food14, tags: ["Plating Style"], addedAt: Date.now() },
  { id: "f15", src: food15, tags: ["Plating Style"], addedAt: Date.now() },
  { id: "f16", src: food16, tags: ["Vibrant Hues"], addedAt: Date.now() },
];

export const getGallery = (): GalleryImage[] => {
  try {
    const data = localStorage.getItem("cg_gallery");
    if (data) return JSON.parse(data);
  } catch (e) {}
  return DEFAULT_GALLERY;
};

export const saveGallery = (images: GalleryImage[]) => {
  localStorage.setItem("cg_gallery", JSON.stringify(images));
};

export const getEnquiries = (): Enquiry[] => {
  try {
    const data = localStorage.getItem("cg_enquiries");
    if (data) return JSON.parse(data);
  } catch (e) {}
  return [];
};

export const saveEnquiry = (enquiry: Omit<Enquiry, "id" | "submittedAt">) => {
  const enquiries = getEnquiries();
  const newEnquiry: Enquiry = {
    ...enquiry,
    id: Math.random().toString(36).slice(2),
    submittedAt: Date.now(),
  };
  localStorage.setItem("cg_enquiries", JSON.stringify([newEnquiry, ...enquiries]));
};

export const deleteEnquiry = (id: string) => {
  const enquiries = getEnquiries().filter((e) => e.id !== id);
  localStorage.setItem("cg_enquiries", JSON.stringify(enquiries));
};
