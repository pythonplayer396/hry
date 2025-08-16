import { Edit, Users, Gift, Heart, Plus, Trash2, Calendar, User, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import ScrollAnimated from "@/components/scroll-animated";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useState } from "react";
import { useAuthStatus } from "@/hooks/use-discord-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const Contribute = () => {
  const { data: authStatus } = useAuthStatus();
  const canEdit = authStatus?.user?.permissions?.includes('edit') || authStatus?.user?.permissions?.includes('all');

  // Fetch contributions
  const { data: contributionsData = [], isLoading } = useQuery({
    queryKey: ['/api/contributions'],
  });

  const contributions = contributionsData.length > 0 ? contributionsData : [
    {
      id: "default-1",
      title: "Discord Nitro Giveaway",
      description: "Help us reach 2000 members and we'll host a massive Discord Nitro giveaway for the community!",
      category: "Community Goal",
      createdAt: "2025-01-15T00:00:00Z",
    },
    {
      id: "default-2",
      title: "Invite Friends & Win",
      description: "Invite your friends to join our Discord server! The more active invites, the bigger the prizes in our weekly draws.",
      category: "Referral",
      createdAt: "2025-01-10T00:00:00Z",
    },
    {
      id: "default-3",
      title: "Content Creation Contest",
      description: "Create amazing content about Fakepixel Giveaways and win exclusive prizes! Share your creativity with the community.",
      category: "Contest",
      createdAt: "2025-01-05T00:00:00Z",
    },
  ];

  const contributionTypes = [
    { value: "code", label: "Code Contribution", icon: Code, description: "Help us improve our bots and website" },
    { value: "community", label: "Community Help", icon: MessageSquare, description: "Moderate, help users, and organize events" },
    { value: "financial", label: "Financial Support", icon: DollarSign, description: "Support server costs and giveaway prizes" },
    { value: "feedback", label: "Feedback & Ideas", icon: Heart, description: "Share suggestions and feedback to improve our community" }
  ];

  const getTypeIcon = (category: string) => {
    const typeConfig = contributionTypes.find(t => t.value.toLowerCase() === category.toLowerCase());
    return typeConfig?.icon || Heart;
  };

  const getTypeColor = (category: string) => {
    const colors: { [key: string]: string } = {
      "community goal": "bg-blue-100 text-blue-800",
      "referral": "bg-green-100 text-green-800",
      "contest": "bg-yellow-100 text-yellow-800",
      "prize": "bg-purple-100 text-purple-800",
      "code": "bg-blue-100 text-blue-800",
      "community": "bg-green-100 text-green-800",
      "financial": "bg-yellow-100 text-yellow-800",
      "feedback": "bg-purple-100 text-purple-800"
    };
    return colors[category.toLowerCase()] || "bg-gray-100 text-gray-800";
  };

  const getStatusColor = (status: string) => {
    const colors = {
      approved: "bg-green-100 text-green-800",
      pending: "bg-yellow-100 text-yellow-800",
      rejected: "bg-red-100 text-red-800"
    };
    return colors[status as keyof typeof colors] || "bg-gray-100 text-gray-800";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <ScrollAnimated animation="slide-down">
            <h1 className="text-4xl font-bold text-neutral-900 mb-6">Contribute to Fakepixel</h1>
          </ScrollAnimated>
          <ScrollAnimated animation="slide-down" delay={1}>
            <p className="text-xl text-neutral-600 max-w-3xl mx-auto">
              Join our amazing community and help us grow! Here are various ways you can contribute 
              and be part of the Fakepixel Giveaways experience.
            </p>
          </ScrollAnimated>
        </div>

        <div className="mb-12">
          <h2 className="text-2xl font-bold text-neutral-900 mb-2">Ways to Contribute</h2>
          <p className="text-neutral-600 mb-8">Join our community and help make Fakepixel Giveaways even better!</p>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {contributionTypes.map((type, index) => {
              const IconComponent = type.icon;
              return (
                <ScrollAnimated key={type.value} animation="slide-up" delay={index + 1}>
                  <Card className="h-full hover-lift">
                    <CardHeader className="text-center">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-4">
                        <IconComponent className="w-6 h-6 text-primary" />
                      </div>
                      <CardTitle className="text-lg">{type.label}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-neutral-600 text-sm text-center">{type.description}</p>
                    </CardContent>
                  </Card>
                </ScrollAnimated>
              );
            })}
          </div>

          <div className="text-center mb-12">
            <ScrollAnimated animation="slide-up" delay={5}>
              <h3 className="text-xl font-bold text-neutral-900 mb-4">Ready to Contribute?</h3>
              <p className="text-neutral-600 mb-6">Join our Discord server to get started or reach out to our staff team!</p>
              <Button asChild className="hover-lift">
                <a href="https://discord.gg/We6pY3TARP" target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Join Discord Server
                </a>
              </Button>
            </ScrollAnimated>
          </div>

          <h2 className="text-2xl font-bold text-neutral-900 mb-6">Recent Community Contributions</h2>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-neutral-600">Loading contribution opportunities...</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {contributions.map((contribution: any, index: number) => {
              const IconComponent = contribution.category ? () => Edit : () => Gift; // Fallback icon if category is missing
              const isDefault = typeof contribution.id === 'string' && contribution.id.startsWith('default-');
              
              return (
                <ScrollAnimated 
                  key={contribution.id}
                  animation="slide-up" 
                  delay={Math.min(index + 1, 6)}
                  className="bg-white rounded-xl p-8 shadow-sm border border-neutral-200 hover-lift relative"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <IconComponent className="w-4 h-4" />
                    <h3 className="font-semibold text-neutral-900">{contribution.title}</h3>
                  </div>
                  <p className="text-neutral-600 text-sm mb-3">{contribution.description}</p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-xs text-neutral-500">
                      <div className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {contribution.contributor || "Anonymous"}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(contribution.createdAt)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge className={getTypeColor(contribution.category)}>
                        {contribution.category}
                      </Badge>
                    </div>
                  </div>
                </ScrollAnimated>
              );
            })}
          </div>
        )}

        {/* Discord Server CTA */}
        <ScrollAnimated animation="slide-up" className="mt-16 bg-gradient-to-r from-primary/10 to-primary/5 rounded-2xl p-8 text-center">
          <h3 className="text-2xl font-bold text-neutral-900 mb-4">
            Ready to Contribute?
          </h3>
          <p className="text-neutral-600 mb-6 max-w-2xl mx-auto">
            Join our Discord server to participate in giveaways, contests, and community events. 
            Be part of the Fakepixel family!
          </p>
          <Button size="lg" className="hover-lift" asChild>
            <a href="https://discord.gg/We6pY3TARP" target="_blank" rel="noopener noreferrer">
              <Gift className="w-5 h-5 mr-2" />
              Join Discord Server
            </a>
          </Button>
        </ScrollAnimated>

        {/* Login prompt for non-authenticated users */}
        {!authStatus?.authenticated && (
          <ScrollAnimated animation="slide-up" className="text-center mt-12 bg-neutral-50 rounded-xl p-8">
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">
              Want to contribute more?
            </h3>
            <p className="text-neutral-600 mb-6">
              Login with Discord to link your contributions and be recognized!
            </p>
            <Button asChild>
              <a href="/auth/discord">Login with Discord</a>
            </Button>
          </ScrollAnimated>
        )}
      </div>
    </section>
  );
};

export default Contribute;