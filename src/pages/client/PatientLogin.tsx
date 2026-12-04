import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Phone, User, ArrowRight } from "lucide-react";
import ClientHeader from "@/components/layout/ClientHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useClinic } from "@/context/ClinicContext";
import { toast } from "sonner";

export default function PatientLogin() {
  const navigate = useNavigate();
  const { state, patientSession, loginAsPatient } = useClinic();
  const [phone, setPhone] = useState("+919876543210");
  const [fullName, setFullName] = useState("Aarav Sharma");

  useEffect(() => {
    if (patientSession) {
      navigate("/patient");
    }
  }, [patientSession, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      toast.error("Please enter a valid 10-digit mobile number");
      return;
    }
    const user = loginAsPatient(phone, fullName);
    toast.success(`Welcome back, ${user.name}`);
    navigate("/patient");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <ClientHeader />

      <main className="flex-1 container mx-auto px-4 py-12 flex items-center justify-center">
        <Card className="w-full max-w-md shadow-lg">
          <CardHeader className="space-y-1">
            <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-2">
              <User className="w-5 h-5" />
            </div>
            <CardTitle className="text-2xl">Patient Sign In</CardTitle>
            <CardDescription>
              Access your dental profile, appointments, and prescriptions using your mobile number.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="space-y-2">
              <span className="text-xs text-muted-foreground block">Quick demo patients:</span>
              <div className="flex flex-wrap gap-1.5">
                {state.patients.slice(0, 4).map((p) => (
                  <Button
                    key={p.id}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs"
                    onClick={() => {
                      setPhone(p.phone);
                      setFullName(p.fullName);
                    }}
                  >
                    {p.fullName}
                  </Button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="client-phone">Mobile Number</Label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-muted-foreground absolute left-3 top-3" />
                  <Input
                    id="client-phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="pl-9"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="client-name">Full Name (for new patients)</Label>
                <Input
                  id="client-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                />
              </div>

              <Button type="submit" className="w-full">
                Continue to My Portal
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
