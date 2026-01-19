import {
    usersWrappedSchema,
    userWrappedSchema,
    userIdWrappedSchema,
    createUserSchema,
    updateUserSchema,
    type CreateUser,
    type UpdateUser,
} from "@guessthesong/dto";
import { routes } from "@/utils/routes";
import { getAccessToken } from "./joinRoom";

export async function fetchAllUsers() {
    const res = await fetch(routes.api.users);
    if (!res.ok) throw new Error("Failed to load users");
    return usersWrappedSchema.parse(await res.json()).users;
}

export async function fetchUserById(id: string) {
    const res = await fetch(`${routes.api.users}/${id}`);
    if (!res.ok) throw new Error("Failed to load user");
    return userWrappedSchema.parse(await res.json()).user;
}

export async function fetchUserIdByUsername(username: string) {
    const res = await fetch(`${routes.api.users}/username/${username}/id`);
    if (!res.ok) throw new Error("Failed to load user id");
    return userIdWrappedSchema.parse(await res.json()).userId;
}

export async function createUser(input: CreateUser) {
    const dto = createUserSchema.parse(input);

    const res = await fetch(routes.api.users, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dto),
    });

    if (!res.ok) throw new Error("Failed to create user");
    return userWrappedSchema.parse(await res.json()).user;
}

export async function updateUser(input: UpdateUser) {
    const token = getAccessToken();
    const dto = updateUserSchema.parse(input);

    const res = await fetch(routes.api.users, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(dto),
    });

    if (!res.ok) throw new Error("Failed to update user");

    // Return updated user and possibly new access token if server provided one
    const body = await res.json();

    return {
        user: userWrappedSchema.parse(body).user,
        accessToken: typeof body.accessToken === "string" ? body.accessToken : null,
    };
}

export async function deleteUser() {
    const token = getAccessToken();

    const res = await fetch(routes.api.users, {
        method: "DELETE",
        headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    });

    if (!res.ok) throw new Error("Failed to delete user");
}
