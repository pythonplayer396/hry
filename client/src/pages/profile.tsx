
import { User, Shield, Calendar, Mail, LogOut, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ScrollAnimated from "@/components/scroll-animated";
import { useAuthStatus, getDiscordAvatarUrl } from "@/hooks/use-discord-data";

const Profile = () => {
  const { data: authData, isLoading } = useAuthStatus();

  const handleSignIn = () => {
    window.location.href = '/api/auth/discord';
  };

  const handleSignOut = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.href = '/';
    } catch (error) {
      console.error('Logout error:', error);
      window.location.href = '/';
    }
  };

  if (isLoading) {
    return (
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-6 lg:px-8">
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-neutral-600">Loading profile...</p>
          </div>
        </div>
      </section>
    );
  }

  if (!authData?.authenticated) {
    return (
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-6 lg:px-8">
          <div className="text-center">
            <ScrollAnimated animation="slide-down">
              <h1 className="text-4xl font-bold text-neutral-900 mb-6">Profile</h1>
            </ScrollAnimated>
            <ScrollAnimated animation="slide-down" delay={1}>
              <p className="text-xl text-neutral-600 max-w-2xl mx-auto mb-8">
                Sign in with Discord to access your profile and see your role in the Fakepixel Giveaways community.
              </p>
            </ScrollAnimated>
            <ScrollAnimated animation="slide-up" delay={2}>
              <Card className="max-w-md mx-auto">
                <CardHeader className="text-center">
                  <User className="w-12 h-12 text-primary mx-auto mb-4" />
                  <CardTitle>Sign In Required</CardTitle>
                  <CardDescription>
                    Connect your Discord account to view your profile
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={handleSignIn} className="w-full" size="lg">
                    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
                    </svg>
                    Sign in with Discord
                  </Button>
                </CardContent>
              </Card>
            </ScrollAnimated>
          </div>
        </div>
      </section>
    );
  }

  const user = authData.user;
  const joinDate = new Date().toLocaleDateString(); // This should come from actual data

  const getRoleColor = (roles: string[]) => {
    if (roles.includes('1296065345424986183')) return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    if (roles.includes('1336379731330994247')) return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    if (roles.includes('1379147275346907297')) return 'bg-red-100 text-red-800 border-red-300';
    if (roles.includes('1383482472368439376')) return 'bg-purple-100 text-purple-800 border-purple-300';
    if (roles.includes('1246460181110460417')) return 'bg-blue-100 text-blue-800 border-blue-300';
    return 'bg-primary/10 text-primary border-primary/30';
  };

  const getHighestRole = (roles: string[]) => {
    const roleHierarchy = {
      '1296065345424986183': 'Owner',
      '1336379731330994247': 'Co Owner',
      '1379147275346907297': 'Main Admin',
      '1383482472368439376': 'Developer',
      '1246460181110460417': 'Admin',
      '1381282844667543572': 'Manager',
      '1268912992225984573': 'Trial Admin',
      '1268911588992225280': 'Moderator',
      '1246460406055178260': 'Helper',
      '1274780898222669999': 'Assistant Helper',
    };

    for (const roleId of roles) {
      if (roleHierarchy[roleId as keyof typeof roleHierarchy]) {
        return roleHierarchy[roleId as keyof typeof roleHierarchy];
      }
    }
    return 'Member';
  };

  return (
    <section className="py-20">
      <div className="max-w-4xl mx-auto px-6 lg:px-8">
        <ScrollAnimated animation="slide-down">
          <h1 className="text-4xl font-bold text-neutral-900 mb-8 text-center">Your Profile</h1>
        </ScrollAnimated>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <ScrollAnimated animation="slide-left" className="lg:col-span-1">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="w-24 h-24 rounded-full mx-auto mb-4 overflow-hidden">
                    <img
                      src={getDiscordAvatarUrl(user.discordId, user.avatar || null)}
                      alt={user.username}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = `https://cdn.discordapp.com/embed/avatars/${parseInt(user.discordId) % 5}.png`;
                      }}
                    />
                  </div>
                  <h2 className="text-xl font-bold text-neutral-900 mb-2">
                    {user.globalName || user.username}
                  </h2>
                  <p className="text-neutral-600 mb-4">@{user.username}</p>
                  
                  {user.isStaff && (
                    <Badge className={`mb-4 ${getRoleColor(user.roles)}`}>
                      <Shield className="w-3 h-3 mr-1" />
                      {getHighestRole(user.roles)}
                    </Badge>
                  )}
                  
                  <Button onClick={handleSignOut} variant="outline" size="sm" className="w-full">
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </Button>
                </div>
              </CardContent>
            </Card>
          </ScrollAnimated>

          {/* Profile Details */}
          <ScrollAnimated animation="slide-right" className="lg:col-span-2">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <User className="w-5 h-5 mr-2" />
                    Account Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-neutral-600">Discord ID</label>
                      <p className="text-neutral-900 font-mono text-sm">{user.discordId}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-neutral-600">Username</label>
                      <p className="text-neutral-900">@{user.username}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-neutral-600">Display Name</label>
                      <p className="text-neutral-900">{user.globalName || user.username}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-neutral-600">Account Type</label>
                      <p className="text-neutral-900">{user.isStaff ? 'Staff Member' : 'Community Member'}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {user.isStaff && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Shield className="w-5 h-5 mr-2" />
                      Staff Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-neutral-600">Highest Role</label>
                        <p className="text-neutral-900 font-semibold">{getHighestRole(user.roles)}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-neutral-600">Permissions</label>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {user.permissions.map((permission) => (
                            <Badge key={permission} variant="secondary" className="text-xs">
                              {permission}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Calendar className="w-5 h-5 mr-2" />
                    Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-neutral-600">Member Since</label>
                      <p className="text-neutral-900">{joinDate}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-neutral-600">Last Activity</label>
                      <p className="text-neutral-900">Online now</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </ScrollAnimated>
        </div>
      </div>
    </section>
  );
};

export default Profile;
