import { z } from "zod";
import { Product } from "@istok/pb-schemas";
import { pb } from "../pb";

export async function getProducts() {
  const raw = await pb.collection("products").getFullList({ sort: "name" });
  return z.array(Product).parse(raw);
}
