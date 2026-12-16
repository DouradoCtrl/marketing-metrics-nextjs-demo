"use client";

import { useSession } from "next-auth/react";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCallback, useEffect, useState, useRef } from "react";
import { Separator } from "@/components/ui/separator";
import {
  CircleCheck,
  CircleX,
  Pencil,
  ShieldCheck,
  ShieldClose,
  Trash2,
  Plus,
} from "lucide-react";
import { Header } from "@/components/header";
import { fetchAllUsers } from "@/services/UsersManagementService";
import { UserAddModal } from "@/components/user-add-modal";
import { UserDeleteModal } from "@/components/user-delete-modal";
import { UserEditModal } from "@/components/user-edit-modal";

interface User {
  id: string;
  name: string;
  email: string;
  username: string;
  role: "ADMIN" | "USER";
  enabled: boolean;
  password?: string;
}

export default function Page() {
  const { data: session } = useSession();
  const [users, setUsers] = useState<User[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const loadedRef = useRef(false);

  const accessToken = (session as { accessToken?: string })?.accessToken;

  const loadUsers = useCallback(() => {
    if (accessToken) {
      fetchAllUsers(accessToken)
        .then(({ users }) => {
          setUsers(users);
        })
        .catch((err) => {
          console.error(err);
          toast.error(err?.message || "Erro ao carregar usuários.");
        });
    }
  }, [accessToken]);

  useEffect(() => {
    if (loadedRef.current) return;
    loadedRef.current = true;
    
    loadUsers();
  }, [loadUsers]);

  const handleDeleteClick = (user: User) => {
    setSelectedUser(user);
    setIsDeleteModalOpen(true);
  };

  const handleEditClick = (user: User) => {
    setSelectedUser(user);
    setIsEditModalOpen(true);
  };

  return (
    <>
      <div className="flex flex-1 flex-col">
        <Header>
          <Button size="sm" className="m-1" onClick={() => setIsAddModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Adicionar Usuário
          </Button>
        </Header>
        <div className="flex flex-1 flex-col p-4 lg:p-6 space-y-6">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold tracking-tight">Gerenciamento de Usuários</h1>
            <p className="text-muted-foreground text-sm">
              Gerencie os usuários do sistema, visualize suas informações e permissões.
            </p>
          </div>
          <Separator />
          <div className="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="text-center">#</TableHead>
                  <TableHead>Nome</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Usuário</TableHead>
                  <TableHead className="text-center">Administrador</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="text-center">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user, index) => (
                  <TableRow key={user.id}>
                    <TableCell className="text-center">{index + 1}</TableCell>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Badge>{user.username}</Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex justify-center">
                        {user.role === "ADMIN" ? (
                          <ShieldCheck className="h-5 w-5 text-emerald-500" />
                        ) : (
                          <ShieldClose className="h-5 w-5 text-muted-foreground" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex justify-center">
                        {user.enabled ? (
                          <CircleCheck className="h-5 w-5 text-emerald-500" />
                        ) : (
                          <CircleX className="h-5 w-5 text-destructive" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-center gap-2">
                        <Button 
                          size="icon" 
                          variant="outline" 
                          className="h-8 w-8"
                          onClick={() => handleEditClick(user)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="icon" 
                          variant="destructive" 
                          className="h-8 w-8"
                          onClick={() => handleDeleteClick(user)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
      <UserAddModal 
        isOpen={isAddModalOpen} 
        onOpenChange={setIsAddModalOpen}
        onUserAdded={loadUsers}
      />
      {selectedUser && (
        <>
          <UserDeleteModal
            isOpen={isDeleteModalOpen}
            onOpenChange={setIsDeleteModalOpen}
            onUserDeleted={loadUsers}
            userId={selectedUser.id}
            userName={selectedUser.name}
            userUsername={selectedUser.username}
          />
          <UserEditModal
            isOpen={isEditModalOpen}
            onOpenChange={setIsEditModalOpen}
            onUserEdited={loadUsers}
            user={selectedUser}
          />
        </>
      )}
    </>
  );
}
