import { useState } from "react";
import { useGetUsers, useUpdateUserRole } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, UserCheck, Check, X, Loader2, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function UserRoleApprovalTable() {
  const { toast } = useToast();
  const { data: users, isLoading } = useGetUsers();
  const updateRoleMutation = useUpdateUserRole();

  const pendingUsers = (users || []).filter(
    (u: any) => u.requestedRole && u.roleStatus === "pending"
  );

  const handleApproveRole = (user: any) => {
    updateRoleMutation.mutate(
      {
        userId: user.id,
        role: user.requestedRole,
        roleStatus: "active",
      },
      {
        onSuccess: () => {
          toast({
            title: "Role Approved",
            description: `User ${user.name} is now an authorized ${user.requestedRole.toUpperCase()}.`,
          });
        },
        onError: (err: any) => {
          toast({
            title: "Role Update Failed",
            description: err.message || "Failed to approve role.",
            variant: "destructive",
          });
        },
      }
    );
  };

  const handleRejectRole = (user: any) => {
    updateRoleMutation.mutate(
      {
        userId: user.id,
        role: "attendee",
        roleStatus: "rejected",
      },
      {
        onSuccess: () => {
          toast({
            title: "Role Request Declined",
            description: `Role request for ${user.name} was declined. User remains an Attendee.`,
          });
        },
        onError: (err: any) => {
          toast({
            title: "Role Update Failed",
            description: err.message || "Failed to decline role request.",
            variant: "destructive",
          });
        },
      }
    );
  };

  if (isLoading) return null;
  if (pendingUsers.length === 0) return null;

  return (
    <Card className="border-amber-500/30 bg-amber-500/5 shadow-xs">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            <CardTitle className="text-lg font-bold">
              Pending Role Upgrade Requests
            </CardTitle>
          </div>
          <Badge variant="outline" className="border-amber-500 text-amber-600 dark:text-amber-400">
            {pendingUsers.length} Pending
          </Badge>
        </div>
        <CardDescription>
          Users who registered and requested Organizer or Approver roles requiring your administrative approval.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {pendingUsers.map((u: any) => (
            <div
              key={u.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-lg border border-border/80 bg-card gap-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-foreground">{u.name}</span>
                  <span className="text-xs text-muted-foreground">({u.email})</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                  <span>Current: <strong className="capitalize">{u.role}</strong></span>
                  <span>•</span>
                  <span>
                    Requested:{" "}
                    <Badge className="bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/30 text-[10px] uppercase font-semibold">
                      {u.requestedRole}
                    </Badge>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <Button
                  size="sm"
                  onClick={() => handleApproveRole(u)}
                  disabled={updateRoleMutation.isPending}
                  className="h-8 px-3 text-xs bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
                >
                  <Check className="h-3.5 w-3.5" /> Approve Role
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleRejectRole(u)}
                  disabled={updateRoleMutation.isPending}
                  className="h-8 px-3 text-xs text-destructive hover:bg-destructive/10 border-destructive/30 gap-1"
                >
                  <X className="h-3.5 w-3.5" /> Decline
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
