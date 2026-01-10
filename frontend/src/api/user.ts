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

export async function updateUser(id: string, input: UpdateUser) {
    const dto = updateUserSchema.parse(input);

    const res = await fetch(`${routes.api.users}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dto),
    });

    if (!res.ok) throw new Error("Failed to update user");
    return userWrappedSchema.parse(await res.json()).user;
}

export async function deleteUser(id: string) {
    const res = await fetch(`${routes.api.users}/${id}`, {
        method: "DELETE",
    });

    if (!res.ok) throw new Error("Failed to delete user");
}
