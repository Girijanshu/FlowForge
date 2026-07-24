import { Button } from "@/components/ui/button";
import prisma from "@/lib/db";

const Page = async () =>{
  const something = true;
  const user = await prisma.user.findMany();
  return(
    <div className = "min-w-screen min-h-screen flex items-center justify-center">
      {JSON.stringify(user)}
    </div>
  );
};

export default Page;