<template>
    <p v-if="this.$props.id">Con id</p>
    <p v-else>Sin id</p>
    <p>{{ this.$props.showId }}</p>
    
</template>

<script>

export default {
    props: {
        id: {type: String, required: false},
        showId: {type: String, required: true}
    }
}

</script>