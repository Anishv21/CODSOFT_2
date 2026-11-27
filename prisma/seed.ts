import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
async function main() {
 const groups = [
  {name:"Starters",items:[["Paneer Tikka","Smoky cottage cheese, peppers and house spices",249,"🧀",true],["Crispy Corn","Golden sweet corn tossed with herbs",179,"🌽",true],["Chicken Wings","Juicy wings glazed with spicy sauce",299,"🍗",false]]},
  {name:"Main Course",items:[["Butter Paneer","Paneer in a rich tomato and butter gravy",329,"🍛",true],["Veg Biryani","Fragrant basmati rice with garden vegetables",269,"🍚",true],["Chicken Biryani","Aromatic dum biryani with tender chicken",349,"🍗",false]]},
  {name:"Desserts",items:[["Gulab Jamun","Warm milk dumplings in rose syrup",119,"🍮",true],["Chocolate Brownie","Warm brownie with chocolate sauce",159,"🍫",true]]},
  {name:"Beverages",items:[["Fresh Lime Soda","Refreshing sweet and salty lime soda",89,"🍋",true],["Cold Coffee","Chilled creamy coffee",139,"🥤",true]]}
 ];
 for (const g of groups) { const c=await prisma.menuCategory.upsert({where:{name:g.name},update:{},create:{name:g.name}}); for (const [name,description,price,image,isVeg] of g.items as [string,string,number,string,boolean][]) { if (!(await prisma.menuItem.findFirst({where:{name}}))) await prisma.menuItem.create({data:{name,description,price,image,isVeg,categoryId:c.id}}); } }
 for(let i=1;i<=12;i++) await prisma.restaurantTable.upsert({where:{tableNumber:i},update:{},create:{tableNumber:i,capacity:i<=4?2:4}});
 console.log("DineDesk demo menu and 12 tables are ready.");
}
main().catch(e=>{console.error(e);process.exit(1)}).finally(async()=>prisma.$disconnect());
