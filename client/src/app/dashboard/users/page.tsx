"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Pagination } from "@/components/common/Pagination";
import { SearchInput } from "@/components/common/SearchInput";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { RequireRole } from "@/components/dashboard/RequireRole";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableSkeleton } from "@/components/common/Skeletons";
import { useChangeRole, useSetBlocked, useAdminUsers } from "@/hooks/useAdmin";
import { ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useAuth } from "@/providers/AuthProvider";
import type { Role, User } from "@/types";

const ROLES: Role[] = ["PLAYER", "OWNER", "ADMIN"];
const showError = (error: unknown) => toast.error(error instanceof ApiError ? error.message : "Update failed");

function UserRow({ user, isMe }: { user: User; isMe: boolean }) {
  const changeRole = useChangeRole();
  const setBlocked = useSetBlocked();

  return (
    <TableRow>
      <TableCell className="whitespace-normal">
        <p className="font-medium">
          {user.name} {isMe && <span className="text-xs text-muted-foreground">(you)</span>}
        </p>
        <p className="text-xs break-all text-muted-foreground">{user.email}</p>
        {user.isBlocked && (
          <Badge variant="destructive" className="mt-1 sm:hidden">
            Blocked
          </Badge>
        )}
      </TableCell>
      <TableCell>
        {/* An admin can't change his own role (the server also blocks it). */}
        <Select
          value={user.role}
          disabled={isMe || changeRole.isPending}
          onValueChange={(role) =>
            changeRole.mutate(
              { id: user.id, role: role as Role },
              { onSuccess: () => toast.success(`${user.name} is now ${role}`), onError: showError },
            )
          }
        >
          <SelectTrigger className="w-28 sm:w-32" aria-label={`Role of ${user.name}`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ROLES.map((role) => (
              <SelectItem key={role} value={role}>
                {role}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </TableCell>
      <TableCell className="hidden md:table-cell">{formatDate(user.createdAt)}</TableCell>
      <TableCell className="hidden sm:table-cell">{user.isBlocked ? <Badge variant="destructive">Blocked</Badge> : <Badge variant="secondary">Active</Badge>}</TableCell>
      <TableCell className="text-right">
        {!isMe && (
          <ConfirmDialog
            trigger={
              <Button size="sm" variant={user.isBlocked ? "outline" : "destructive"} disabled={setBlocked.isPending}>
                {user.isBlocked ? "Unblock" : "Block"}
              </Button>
            }
            title={user.isBlocked ? `Unblock ${user.name}?` : `Block ${user.name}?`}
            description={
              user.isBlocked ? "They will be able to log in again." : "They will be logged out and cannot log in until unblocked."
            }
            confirmLabel={user.isBlocked ? "Unblock" : "Block"}
            onConfirm={() =>
              setBlocked.mutate(
                { id: user.id, isBlocked: !user.isBlocked },
                { onSuccess: () => toast.success(user.isBlocked ? "User unblocked" : "User blocked"), onError: showError },
              )
            }
          />
        )}
      </TableCell>
    </TableRow>
  );
}

function UsersTable() {
  const { user: me } = useAuth();
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<Role | "ALL">("ALL");
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error, refetch } = useAdminUsers({
    search,
    role: role === "ALL" ? undefined : role,
    page,
  });

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader title="Users" description="Change roles and block or unblock accounts." />
      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchInput placeholder="Search name or email" onSearch={handleSearch} />
        <Select
          value={role}
          onValueChange={(value) => {
            setRole(value as Role | "ALL");
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-40" aria-label="Filter by role">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All roles</SelectItem>
            {ROLES.map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {isLoading && <TableSkeleton columns={3} />}
      {isError && <ErrorState error={error} onRetry={() => refetch()} />}
      {data && data.data.length === 0 && <EmptyState title="No users found" description="Try another search." />}
      {data && data.data.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="hidden md:table-cell">Joined</TableHead>
                  <TableHead className="hidden sm:table-cell">Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((user) => (
                  <UserRow key={user.id} user={user} isMe={user.id === me?.id} />
                ))}
              </TableBody>
            </Table>
          </div>
          <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <RequireRole roles={["ADMIN"]}>
      <UsersTable />
    </RequireRole>
  );
}
