import { defineStore } from "pinia";
import { computed, ref } from "vue";

export const useCacheStore = defineStore("cacheStore", () => {
    const cachedElement = ref(null)
    const getCachedElement = computed(()=> cachedElement.value)

    return {
        cachedElement, getCachedElement
    }
})