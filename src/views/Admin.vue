<template>
    <div>
        <ShowAdminPanel v-if="objectType == 'show'"  :id="this.$props.id"></ShowAdminPanel>
        <SeasonAdminPanel v-else-if="objectType == 'season'" :id="this.$props.id" :showId="this.$route.query.showId"></SeasonAdminPanel>
        <EpisodeAdminPanel v-else-if="objectType == 'episode'" :id="this.$props.id" :seasonId="this.$route.query.seasonId"></EpisodeAdminPanel>
        <CharacterAdminPanel v-else-if="objectType == 'character'" :id="this.$props.id"></CharacterAdminPanel>
        <ActorAdminPanel v-else-if="objectType == 'actor'" :id="this.$props.id"></ActorAdminPanel>
        <AdminPanelError v-else></AdminPanelError>
    </div>
</template>

<script>
import ShowAdminPanel from '../components/ShowAdminPanel.vue';
import SeasonAdminPanel from '@/components/SeasonAdminPanel.vue';
import EpisodeAdminPanel from '@/components/EpisodeAdminPanel.vue';
import CharacterAdminPanel from '@/components/CharacterAdminPanel.vue';
import ActorAdminPanel from '@/components/ActorAdminPanel.vue';
import AdminPanelError from '@/components/AdminPanelError.vue';
export default {
    props: {
        objectType: {type: String, required: true},
        id: {type: String, required: false}
    },
    components: {
        ShowAdminPanel,
        SeasonAdminPanel,
        EpisodeAdminPanel,
        CharacterAdminPanel,
        ActorAdminPanel,
        AdminPanelError
    }
}

</script>