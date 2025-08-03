import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { FileText, CalendarDays, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function DocumentsHubPage() {
  return (
    <div className="bg-background">
      <header className="bg-primary text-primary-foreground py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold font-headline">Documents Hub</h1>
          <p className="mt-4 text-lg max-w-3xl mx-auto">
            Find important documents, newsletters, and academic schedules all in one place.
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Link href="/documents/newsletters" className="group">
            <Card className="h-full shadow-lg hover:shadow-xl hover:border-primary transition-all duration-300">
              <CardHeader className="flex-row items-center gap-4">
                <div className="bg-primary/10 p-3 rounded-full">
                  <FileText className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-headline">Newsletters</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Stay informed with our periodic IT newsletters, featuring updates, tips, and tech news.
                </CardDescription>
                <div className="flex items-center text-primary font-semibold mt-4 group-hover:gap-3 transition-all duration-300">
                  View Newsletters <ArrowRight className="h-5 w-5 ml-2" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/documents/timetables" className="group">
            <Card className="h-full shadow-lg hover:shadow-xl hover:border-primary transition-all duration-300">
              <CardHeader className="flex-row items-center gap-4">
                <div className="bg-primary/10 p-3 rounded-full">
                  <CalendarDays className="h-8 w-8 text-primary" />
                </div>
                <div>
                    <CardTitle className="text-2xl font-headline">Timetables</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Access the latest academic timetables and course schedules for all departments.
                </CardDescription>
                <div className="flex items-center text-primary font-semibold mt-4 group-hover:gap-3 transition-all duration-300">
                  View Timetables <ArrowRight className="h-5 w-5 ml-2" />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </main>
    </div>
  );
}
