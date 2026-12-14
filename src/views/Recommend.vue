<template>
    <div></div>
</template>

<script>
import { useAuthStore } from '@/store/authStore';
import { useCookies } from '@vueuse/integrations/useCookies';
const cookies = useCookies(["token"])
const authStore = useAuthStore()
export default {
    data() {

    },
    props: {
        id: {type: String, required: true}
    },
    created() {

    },
    methods: {
    },
}

</script>