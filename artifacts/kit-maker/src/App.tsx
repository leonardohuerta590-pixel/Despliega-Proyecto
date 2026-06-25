import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { KitProvider } from "@/context/KitContext";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import type { ComponentType } from "react";

import Home from "@/pages/home";
import Assemble from "@/pages/assemble";
import Packing from "@/pages/packing";
import Done from "@/pages/done";
import KitForm from "@/pages/kit-form";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";

const queryClient = new QueryClient();

function PrivateRoute({ component: Component }: { component: ComponentType }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-50 to-teal-50">
        <div className="text-center">
          <div className="text-5xl mb-4 animate-pulse">📦</div>
          <p className="text-gray-500 font-medium">Cargando…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  return <Component />;
}

function PublicOnlyRoute({ component: Component }: { component: ComponentType }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;
  if (user) return <Redirect to="/dashboard" />;

  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/login">
        <PublicOnlyRoute component={Login} />
      </Route>
      <Route path="/register">
        <PublicOnlyRoute component={Register} />
      </Route>
      <Route path="/dashboard">
        <PrivateRoute component={Dashboard} />
      </Route>
      <Route path="/">
        <PrivateRoute component={Home} />
      </Route>
      <Route path="/kits/new">
        <PrivateRoute component={KitForm} />
      </Route>
      <Route path="/kit/:id/edit">
        <PrivateRoute component={KitForm} />
      </Route>
      <Route path="/kit/:id/assemble">
        <PrivateRoute component={Assemble} />
      </Route>
      <Route path="/kit/:id/packing">
        <PrivateRoute component={Packing} />
      </Route>
      <Route path="/kit/:id/done">
        <PrivateRoute component={Done} />
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <KitProvider>
              <Router />
            </KitProvider>
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
