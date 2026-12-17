import { defineStore } from "pinia";
import { computed, reactive, } from "vue";

export const useCacheStore = defineStore("cacheStore", () => {
    const cachedElement = reactive({})
    const getCachedElement = computed(()=> cachedElement.value)

    return {
        cachedElement, getCachedElement
    }
})