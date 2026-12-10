<template>
    <div v-for="friend in friends" :key="friend">
        <button @click="changeSelectedUser(friend.userId)">{{ friend.username }}</button>
    </div>
    <div>
        <form @submit.prevent="sendMessage()">
            <input v-model="messageBoxContent" id="messageBoxContent" name="messageBoxContent" ref="messageBoxContent">
        </form>
    </div>
</template>

<script>
import SockJS from "sockjs-client/dist/sockjs"
import Stomp from 'webstomp-client'
import { useAuthStore } from "@/store/authStore";
import { useCookies } from "@vueuse/integrations/useCookies";
const authStore = useAuthStore();
const cookies = useCookies(["token"])

export default {
    data() {
        return {
            socket: null,
            stompClient: null,
            friends: null,
            selectedUser: null,
            messageBoxContent: null
        }
    },
    created() {
        this.socket = new SockJS("http://localhost:8080/ws")
        this.stompClient = Stomp.over(this.socket)
        this.stompClient.connect({Authorization: `Bearer ${cookies.get("token")}`}, this.onConnected)
    },
    methods: {

        onConnected() {
            console.log("boooof funciona")
            this.stompClient.subscribe(`/user/${authStore.userId}/queue/messages`);
            this.friends = this.getAllFriends()
        },
        sendMessage() {
            if (this.messageBoxContent && this.stompClient) {
                const body = JSON.stringify({
                    userSenderId: authStore.getUserId,
                    userReceiverId: this.selectedUser,
                    content: this.messageBoxContent,
                    timestamp: Date.now()
                });
                console.log(body)
                console.log(typeof body)
                this.stompClient.send(
                "/api/chat",
                body,
                {"content-type": "application/json"}
                );
            }
        },
        changeSelectedUser(friendId) {
            this.selectedUser = friendId
        },
        async getAllFriends() {
            const data = await fetch (`http://localhost:8080/api/friends`, {
                    method: 'get',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + cookies.get("token")
                    }})
                    if (data.status === 200) {
                        const response = await data.json()
                        console.log(response.content)
                        this.friends = response.content
                    }
        },
        async getAllMessagesBetweenUserAndFriend(friendId) {
            const data = await fetch (`http://localhost:8080/api/chats/${authStore.userId}/${friendId}`, {
                    method: 'get',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + cookies.get("token")
                    }})
                    if (data.status === 200) {
                        const response = await data.json()
                    }
        }
    },

}

</script>