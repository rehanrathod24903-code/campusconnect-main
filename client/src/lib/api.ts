import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const API_BASE = "/api";

export const useGetEvents = (status?: string) => {
  return useQuery({
    queryKey: ["events", status],
    queryFn: async () => {
      const url = status ? `${API_BASE}/events?status=${status}` : `${API_BASE}/events`;
      const res = await fetch(url);
      return res.json();
    },
  });
};

export const useGetEvent = (id: string) => {
  return useQuery({
    queryKey: ["event", id],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/events/${id}`);
      return res.json();
    },
    enabled: !!id,
  });
};

export const useCreateEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(`${API_BASE}/events`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
    },
  });
};

export const useUpdateEventStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await fetch(`${API_BASE}/events/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
    },
  });
};

export const useRegisterEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ eventId, userId }: { eventId: string; userId: string }) => {
      const res = await fetch(`${API_BASE}/events/${eventId}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      queryClient.invalidateQueries({ queryKey: ["activities"] });
    },
  });
};

export const useGetActivities = () => {
  return useQuery({
    queryKey: ["activities"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/activities?limit=10`);
      return res.json();
    },
  });
};

export const useGetAnalytics = () => {
  return useQuery({
    queryKey: ["analytics"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/analytics/events`);
      return res.json();
    },
  });
};

export const useCreateReview = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ eventId, rating, comment }: { eventId: string; rating: number; comment: string }) => {
      const res = await fetch(`${API_BASE}/events/${eventId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment }),
      });
      if (!res.ok) {
        throw new Error(await res.text());
      }
      return res.json();
    },
    onSuccess: (_, { eventId }) => {
      queryClient.invalidateQueries({ queryKey: ["event", eventId] });
      queryClient.invalidateQueries({ queryKey: ["activities"] });
    },
  });
};

export const useGetUserEvents = (userId: string) => {
  return useQuery({
    queryKey: ["userEvents", userId],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/users/${userId}/events`);
      if (!res.ok) {
        throw new Error("Failed to fetch user events");
      }
      return res.json();
    },
    enabled: !!userId,
  });
};

export const useGetNotifications = (userId: string) => {
  return useQuery({
    queryKey: ["notifications", userId],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/notifications/${userId}`);
      if (!res.ok) {
        throw new Error("Failed to fetch notifications");
      }
      return res.json();
    },
    enabled: !!userId,
  });
};

export const useGetMyTickets = () => {
  return useQuery({
    queryKey: ["myTickets"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/my-tickets`);
      if (!res.ok) {
        throw new Error("Failed to fetch tickets");
      }
      return res.json();
    },
  });
};

export interface RegistrationFilters {
  eventId?: string;
  status?: string;
  search?: string;
}

export const useGetRegistrations = (filters: RegistrationFilters = {}) => {
  const { eventId, status, search } = filters;
  const params = new URLSearchParams();
  if (eventId && eventId !== "all") params.append("eventId", eventId);
  if (status && status !== "all") params.append("status", status);
  if (search) params.append("search", search);

  const queryString = params.toString();
  const url = queryString ? `${API_BASE}/registrations?${queryString}` : `${API_BASE}/registrations`;

  return useQuery({
    queryKey: ["registrations", eventId, status, search],
    queryFn: async () => {
      const res = await fetch(url);
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to fetch registrations");
      }
      return res.json();
    },
  });
};

export const useUpdateRegistrationStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      registrationId,
      status,
      rejectionReason,
    }: {
      registrationId: string;
      status: "approved" | "rejected" | "cancelled";
      rejectionReason?: string;
    }) => {
      const res = await fetch(`${API_BASE}/registrations/${registrationId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, rejectionReason }),
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to update registration status");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["registrations"] });
      queryClient.invalidateQueries({ queryKey: ["events"] });
      queryClient.invalidateQueries({ queryKey: ["myTickets"] });
      queryClient.invalidateQueries({ queryKey: ["userEvents"] });
      queryClient.invalidateQueries({ queryKey: ["activities"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
};

export const useGetUsers = () => {
  return useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/users`);
      if (!res.ok) {
        throw new Error("Failed to fetch users");
      }
      return res.json();
    },
  });
};

export const useUpdateUserRole = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      userId,
      role,
      roleStatus = "active",
    }: {
      userId: string;
      role: string;
      roleStatus?: string;
    }) => {
      const res = await fetch(`${API_BASE}/users/${userId}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, roleStatus }),
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to update user role");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
};


