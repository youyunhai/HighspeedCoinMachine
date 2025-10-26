/* 
	直接引入使用
	MACaddress()
 */
export default {
    MACaddress: function() {
        var Build = plus.android.importClass('android.os.Build');
        let macAddress = ''
        if (Build.VERSION.SDK_INT < 23) //android 6.0以下版本
        {
            macAddress = this.WifiInfoMac();
        } else if (Build.VERSION.SDK_INT == 23) //android 6.0
        {
            macAddress = this.ReaderMac();
        } else {
            macAddress = this.NetworkMac();
        }
        if (macAddress == '02:00:00:00:00:00') {
            macAddress = uni.getDeviceInfo().deviceId.replace(/:/g, '').slice(0, 12).toUpperCase()
        }
        else {
            macAddress = macAddress.replace(/:/g, '').slice(0, 12).toUpperCase()
        }
        return macAddress
    },
    getMacAddress: function() {
        var net = plus.android.importClass("java.net.NetworkInterface")
        var wl0 = net.getByName('wlan0')  
        var macByte = wl0.getHardwareAddress()  
        var str = ''  
        //下面这段代码来自网络  
        if (!macByte) {
            return '02:00:00:00:00:00'
        }
        for (var i = 0; i < macByte.length; i++) {  
            var tmp = "";  
            var num = macByte[i];  
            if (num < 0) {        
                tmp =(255+num+1).toString(16);  
            } else {  
                tmp = num.toString(16);  
            }  
            if (tmp.length == 1) {  
                tmp = "0" + tmp;  
            }  
            str += tmp;  
        }  
        str = str.toUpperCase()
        return str
    },
    WifiInfoMac: function() {
        var Context = plus.android.importClass("android.content.Context");
        var WifiManager = plus.android.importClass("android.net.wifi.WifiManager");
        var wifiManager = plus.android.runtimeMainActivity().getSystemService(Context.WIFI_SERVICE);
        var WifiInfo = plus.android.importClass("android.net.wifi.WifiInfo");
        var wifiInfo = wifiManager.getConnectionInfo();
        return wifiInfo.getMacAddress();
    },
    ReaderMac: function() {
        try {
            var BufferedReader = plus.android.importClass("java.io.BufferedReader");
            var FileReader = plus.android.importClass("java.io.FileReader");
            var file = new FileReader("/sys/class/net/wlan0/address");
            var reader = new BufferedReader(file, 256);
            var address = reader.readLine();
            reader.close();
            return address;
        } catch (error) {
            this.NetworkMac();
            return "02:00:00:00:00:00";
        }
    },
    NetworkMac: function() {
        var NetworkInterface = plus.android.importClass("java.net.NetworkInterface");
        var networkInterface = NetworkInterface.getByName("eth1");
        if (networkInterface == null) {
            networkInterface = NetworkInterface.getByName("wlan0");
        }
        if (networkInterface == null) {
            this.isWifi();
            return "02:00:00:00:00:00";
        }
        var mac = networkInterface.getHardwareAddress();
        var macArr = [];
        for (var i in mac) {
            macArr.push(this.format(mac[i]));
        }
        return macArr.join(":");
    },
    format: function(mac) {
        if (parseInt(mac) >= 0) {
            var numbder = parseInt(mac).toString(16);
            var num = numbder.length == 1 ? "0" + numbder : numbder;
            return num;
        } else {
            var numbder = parseInt(256 - Math.abs(mac)).toString(16);
            var num = numbder.length == 1 ? "0" + numbder : numbder;
            return num;
        }
    },
    isWifi: function() {
        if (plus.networkinfo.getCurrentType() == plus.networkinfo.CONNECTION_WIFI) {
            return "02:00:00:00:00:00";
        } else {
            plus.nativeUI.confirm("需要打开WiFi才能获取到MAC地址,是否去打开WiFi", function(event) {
                if (event.index == 0) {
                    var main = plus.android.runtimeMainActivity();
                    var Intent = plus.android.importClass('android.content.Intent');
                    var intent = new Intent();
                    intent.setClassName("com.android.settings",
                        "com.android.settings.wifi.WifiSettings");
                    main.startActivity(intent);
                }
            });
        }
    }
};