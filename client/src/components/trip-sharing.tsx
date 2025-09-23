import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Share2, Users, Link2, Mail, Copy, Check, UserPlus, Settings, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface TripSharingProps {
  tripId: string;
}

interface Collaborator {
  id: string;
  email: string;
  name: string;
  role: 'owner' | 'editor' | 'viewer';
  inviteStatus: 'pending' | 'accepted' | 'declined';
  invitedAt: string;
  joinedAt?: string;
}

interface ShareLink {
  id: string;
  shareToken: string;
  permissions: 'view' | 'edit';
  expiresAt?: string;
  isActive: number;
  createdAt: string;
}

export default function TripSharing({ tripId }: TripSharingProps) {
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  const [isLinkDialogOpen, setIsLinkDialogOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteRole, setInviteRole] = useState<'editor' | 'viewer'>("viewer");
  const [linkPermission, setLinkPermission] = useState<'view' | 'edit'>("view");
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch collaborators
  const { data: collaborators = [] } = useQuery<Collaborator[]>({
    queryKey: ["/api/trips", tripId, "collaborators"],
  });

  // Fetch share links
  const { data: shareLinks = [] } = useQuery<ShareLink[]>({
    queryKey: ["/api/trips", tripId, "shares"],
  });

  // Invite collaborator mutation
  const inviteCollaboratorMutation = useMutation({
    mutationFn: async (data: { email: string; name: string; role: string }) => {
      return apiRequest("POST", `/api/trips/${tripId}/collaborators`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trips", tripId, "collaborators"] });
      setInviteEmail("");
      setInviteName("");
      setInviteRole("viewer");
      setIsInviteDialogOpen(false);
      toast({
        title: "Invitation sent",
        description: "Collaborator has been invited to the trip.",
      });
    },
    onError: () => {
      toast({
        title: "Failed to send invitation",
        description: "Please try again.",
        variant: "destructive",
      });
    },
  });

  // Create share link mutation
  const createShareLinkMutation = useMutation({
    mutationFn: async (data: { permissions: string; expiresAt?: string }) => {
      return apiRequest("POST", `/api/trips/${tripId}/shares`, data);
    },
    onSuccess: (data: ShareLink) => {
      queryClient.invalidateQueries({ queryKey: ["/api/trips", tripId, "shares"] });
      setIsLinkDialogOpen(false);
      // Auto-copy the link
      const shareUrl = `${window.location.origin}/shared/${data.shareToken}`;
      copyToClipboard(shareUrl, data.shareToken);
      toast({
        title: "Share link created",
        description: "Link has been copied to clipboard.",
      });
    },
    onError: () => {
      toast({
        title: "Failed to create share link",
        description: "Please try again.",
        variant: "destructive",
      });
    },
  });

  // Update collaborator role mutation
  const updateCollaboratorMutation = useMutation({
    mutationFn: async (data: { collaboratorId: string; role: string }) => {
      return apiRequest("PATCH", `/api/collaborators/${data.collaboratorId}`, { role: data.role });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trips", tripId, "collaborators"] });
      toast({
        title: "Role updated",
        description: "Collaborator role has been updated.",
      });
    },
  });

  // Remove collaborator mutation
  const removeCollaboratorMutation = useMutation({
    mutationFn: async (collaboratorId: string) => {
      return apiRequest("DELETE", `/api/collaborators/${collaboratorId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trips", tripId, "collaborators"] });
      toast({
        title: "Collaborator removed",
        description: "Collaborator has been removed from the trip.",
      });
    },
  });

  const copyToClipboard = async (url: string, token: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedToken(token);
      setTimeout(() => setCopiedToken(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'owner': return 'bg-primary text-primary-foreground';
      case 'editor': return 'bg-secondary text-secondary-foreground';
      case 'viewer': return 'bg-muted text-muted-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'accepted': return 'bg-secondary text-secondary-foreground';
      case 'pending': return 'bg-accent text-accent-foreground';
      case 'declined': return 'bg-destructive text-destructive-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center" data-testid="trip-sharing-title">
          <Share2 className="w-5 h-5 mr-2" />
          Trip Sharing & Collaboration
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="collaborators" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="collaborators" data-testid="tab-collaborators">
              <Users className="w-4 h-4 mr-2" />
              Collaborators ({collaborators.length})
            </TabsTrigger>
            <TabsTrigger value="links" data-testid="tab-links">
              <Link2 className="w-4 h-4 mr-2" />
              Share Links ({shareLinks.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="collaborators" className="space-y-4">
            {/* Invite Button */}
            <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
              <DialogTrigger asChild>
                <Button className="w-full" data-testid="button-invite-collaborator">
                  <UserPlus className="w-4 h-4 mr-2" />
                  Invite Collaborator
                </Button>
              </DialogTrigger>
              <DialogContent data-testid="dialog-invite-collaborator">
                <DialogHeader>
                  <DialogTitle>Invite Collaborator</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="invite-email">Email Address</Label>
                    <Input
                      id="invite-email"
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="colleague@example.com"
                      data-testid="input-invite-email"
                    />
                  </div>
                  <div>
                    <Label htmlFor="invite-name">Full Name</Label>
                    <Input
                      id="invite-name"
                      value={inviteName}
                      onChange={(e) => setInviteName(e.target.value)}
                      placeholder="John Doe"
                      data-testid="input-invite-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="invite-role">Role</Label>
                    <Select value={inviteRole} onValueChange={(value: 'editor' | 'viewer') => setInviteRole(value)}>
                      <SelectTrigger data-testid="select-invite-role">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="viewer">Viewer - Can view trip details</SelectItem>
                        <SelectItem value="editor">Editor - Can modify trip plans</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      onClick={() => setIsInviteDialogOpen(false)}
                      data-testid="button-cancel-invite"
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={() => inviteCollaboratorMutation.mutate({ 
                        email: inviteEmail, 
                        name: inviteName, 
                        role: inviteRole 
                      })}
                      disabled={!inviteEmail || !inviteName || inviteCollaboratorMutation.isPending}
                      data-testid="button-send-invite"
                    >
                      {inviteCollaboratorMutation.isPending ? "Sending..." : "Send Invitation"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            {/* Collaborators List */}
            <div className="space-y-3">
              {collaborators.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No collaborators yet</p>
                  <p className="text-sm">Invite people to plan this trip together</p>
                </div>
              ) : (
                collaborators.map((collaborator) => (
                  <div 
                    key={collaborator.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                    data-testid={`collaborator-${collaborator.id}`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{collaborator.name}</span>
                        <Badge className={getRoleBadgeColor(collaborator.role)}>
                          {collaborator.role}
                        </Badge>
                        <Badge className={getStatusBadgeColor(collaborator.inviteStatus)}>
                          {collaborator.inviteStatus}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {collaborator.email}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Invited {formatDate(collaborator.invitedAt)}
                        {collaborator.joinedAt && ` • Joined ${formatDate(collaborator.joinedAt)}`}
                      </div>
                    </div>
                    {collaborator.role !== 'owner' && (
                      <div className="flex gap-1">
                        <Select 
                          value={collaborator.role} 
                          onValueChange={(role) => updateCollaboratorMutation.mutate({ 
                            collaboratorId: collaborator.id, 
                            role 
                          })}
                        >
                          <SelectTrigger className="w-24">
                            <Settings className="w-3 h-3" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="viewer">Viewer</SelectItem>
                            <SelectItem value="editor">Editor</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => removeCollaboratorMutation.mutate(collaborator.id)}
                          disabled={removeCollaboratorMutation.isPending}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="links" className="space-y-4">
            {/* Create Link Button */}
            <Dialog open={isLinkDialogOpen} onOpenChange={setIsLinkDialogOpen}>
              <DialogTrigger asChild>
                <Button className="w-full" data-testid="button-create-share-link">
                  <Link2 className="w-4 h-4 mr-2" />
                  Create Share Link
                </Button>
              </DialogTrigger>
              <DialogContent data-testid="dialog-create-link">
                <DialogHeader>
                  <DialogTitle>Create Share Link</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="link-permission">Permission Level</Label>
                    <Select value={linkPermission} onValueChange={(value: 'view' | 'edit') => setLinkPermission(value)}>
                      <SelectTrigger data-testid="select-link-permission">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="view">View Only - Can view trip details</SelectItem>
                        <SelectItem value="edit">Edit Access - Can modify trip plans</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Alert>
                    <AlertDescription>
                      Anyone with this link will be able to access your trip with the selected permissions.
                    </AlertDescription>
                  </Alert>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      onClick={() => setIsLinkDialogOpen(false)}
                      data-testid="button-cancel-link"
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={() => createShareLinkMutation.mutate({ permissions: linkPermission })}
                      disabled={createShareLinkMutation.isPending}
                      data-testid="button-generate-link"
                    >
                      {createShareLinkMutation.isPending ? "Creating..." : "Generate Link"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            {/* Share Links List */}
            <div className="space-y-3">
              {shareLinks.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Link2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No share links created</p>
                  <p className="text-sm">Create shareable links for easy access</p>
                </div>
              ) : (
                shareLinks.map((link) => (
                  <div 
                    key={link.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                    data-testid={`share-link-${link.id}`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Badge className={link.permissions === 'edit' ? 'bg-secondary' : 'bg-muted'}>
                          {link.permissions === 'edit' ? 'Edit Access' : 'View Only'}
                        </Badge>
                        {!link.isActive && <Badge variant="destructive">Inactive</Badge>}
                      </div>
                      <div className="text-sm text-muted-foreground font-mono">
                        {window.location.origin}/shared/{link.shareToken}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Created {formatDate(link.createdAt)}
                        {link.expiresAt && ` • Expires ${formatDate(link.expiresAt)}`}
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => copyToClipboard(
                        `${window.location.origin}/shared/${link.shareToken}`,
                        link.shareToken
                      )}
                      data-testid={`button-copy-${link.id}`}
                    >
                      {copiedToken === link.shareToken ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </Button>
                  </div>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}