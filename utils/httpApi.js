export default {
	//发消息到服务器
    sendLog(deviceId, type, content) {
        uni.request({
            // url: 'https://quguhai.gzhuoli.com/youka/app/log',
            url: '',
            method: 'POST',
            data: {
                deviceId: deviceId,
                type: type,
                content: content
            }
        })
    }
}