import { defineStore } from "pinia";
import { computed, ref } from "vue";

export const useAuthStore = defineStore("authStore", () => {
    const userId = ref(null)
    const userRole= ref(null)
    const getUserId = computed(()=> userId.value)
    const getUserRole = computed(()=> userRole.value)

    return {
        userId, userRole, getUserId, getUserRole
    }
})