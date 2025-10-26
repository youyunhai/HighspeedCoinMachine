if (typeof Promise !== "undefined" && !Promise.prototype.finally) {
  Promise.prototype.finally = function(callback) {
    const promise = this.constructor;
    return this.then(
      (value) => promise.resolve(callback()).then(() => value),
      (reason) => promise.resolve(callback()).then(() => {
        throw reason;
      })
    );
  };
}
;
if (typeof uni !== "undefined" && uni && uni.requireGlobal) {
  const global = uni.requireGlobal();
  ArrayBuffer = global.ArrayBuffer;
  Int8Array = global.Int8Array;
  Uint8Array = global.Uint8Array;
  Uint8ClampedArray = global.Uint8ClampedArray;
  Int16Array = global.Int16Array;
  Uint16Array = global.Uint16Array;
  Int32Array = global.Int32Array;
  Uint32Array = global.Uint32Array;
  Float32Array = global.Float32Array;
  Float64Array = global.Float64Array;
  BigInt64Array = global.BigInt64Array;
  BigUint64Array = global.BigUint64Array;
}
;
if (uni.restoreGlobal) {
  uni.restoreGlobal(Vue, weex, plus, setTimeout, clearTimeout, setInterval, clearInterval);
}
(function(vue) {
  "use strict";
  function formatAppLog(type, filename, ...args) {
    if (uni.__log__) {
      uni.__log__(type, filename, ...args);
    } else {
      console[type].apply(console, [...args, filename]);
    }
  }
  const httpApi = {
    //发消息到服务器
    sendLog(deviceId, type, content) {
      uni.request({
        // url: 'https://quguhai.gzhuoli.com/youka/app/log',
        url: "",
        method: "POST",
        data: {
          deviceId,
          type,
          content
        }
      });
    }
  };
  const MACaddress = {
    MACaddress: function() {
      var Build = plus.android.importClass("android.os.Build");
      let macAddress = "";
      if (Build.VERSION.SDK_INT < 23) {
        macAddress = this.WifiInfoMac();
      } else if (Build.VERSION.SDK_INT == 23) {
        macAddress = this.ReaderMac();
      } else {
        macAddress = this.NetworkMac();
      }
      if (macAddress == "02:00:00:00:00:00") {
        macAddress = uni.getDeviceInfo().deviceId.replace(/:/g, "").slice(0, 12).toUpperCase();
      } else {
        macAddress = macAddress.replace(/:/g, "").slice(0, 12).toUpperCase();
      }
      return macAddress;
    },
    getMacAddress: function() {
      var net = plus.android.importClass("java.net.NetworkInterface");
      var wl0 = net.getByName("wlan0");
      var macByte = wl0.getHardwareAddress();
      var str = "";
      if (!macByte) {
        return "02:00:00:00:00:00";
      }
      for (var i = 0; i < macByte.length; i++) {
        var tmp = "";
        var num = macByte[i];
        if (num < 0) {
          tmp = (255 + num + 1).toString(16);
        } else {
          tmp = num.toString(16);
        }
        if (tmp.length == 1) {
          tmp = "0" + tmp;
        }
        str += tmp;
      }
      str = str.toUpperCase();
      return str;
    },
    WifiInfoMac: function() {
      var Context = plus.android.importClass("android.content.Context");
      plus.android.importClass("android.net.wifi.WifiManager");
      var wifiManager = plus.android.runtimeMainActivity().getSystemService(Context.WIFI_SERVICE);
      plus.android.importClass("android.net.wifi.WifiInfo");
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
            var Intent = plus.android.importClass("android.content.Intent");
            var intent = new Intent();
            intent.setClassName(
              "com.android.settings",
              "com.android.settings.wifi.WifiSettings"
            );
            main.startActivity(intent);
          }
        });
      }
    }
  };
  const _export_sfc = (sfc, props) => {
    const target = sfc.__vccOpts || sfc;
    for (const [key, val] of props) {
      target[key] = val;
    }
    return target;
  };
  const _sfc_main$1 = {
    data() {
      return {
        //接入数据
        //投币方式
        usetype: "card",
        // card 刷卡,icon 投币
        //玩家信息
        cardInfo: {
          userName: "1号玩家",
          coin: 7349,
          ticket: 8429
        },
        deviceId: "",
        //投币机ID,通过getStorageSync或mac地址读取
        //游戏设备
        playDevices: [
          {
            name: "疯狂魔鬼城",
            //游戏名称
            playDevicesId: "08002700AEA1",
            //游戏机ID
            PNum: 10
            //游戏机投币口数量
          },
          {
            name: "摇钱树",
            //游戏名称
            playDevicesId: "08002700AEA2",
            //游戏机ID
            PNum: 8
            //游戏机投币口数量
          },
          {
            name: "游戏3",
            //游戏名称
            playDevicesId: "08002700AEA3",
            //游戏机ID
            PNum: 3
            //游戏机投币口数量
          }
        ],
        //选中的游戏设备
        selectPlayDevices: {
          name: "疯狂魔鬼城",
          //游戏名称
          playDevicesId: "08002700AEA1",
          //游戏机ID
          PNum: 10
          //游戏机投币口数量
        },
        //变量
        willInputIcon: 0,
        //要投出去的币的数量	
        alreadyInputIcon: 0,
        //已投币
        //游戏名称下拉选项
        showDrop: false,
        // 下拉列表开关
        selectedPs: [],
        // 选中的口 例:[1,3,7]
        pCoinMap: {},
        counting: false,
        // 是否正在数币
        tmpCount: 0
        // 倒计时剩余币数
      };
    },
    computed: {
      pButtons() {
        return Array.from({
          length: this.selectPlayDevices.PNum
        }, (_, i) => i + 1);
      }
    },
    onShow() {
      this.deviceId = uni.getStorageSync("deviceId");
      if (!this.deviceId) {
        this.deviceId = MACaddress.MACaddress();
        uni.setStorageSync("deviceId", this.deviceId);
      }
      formatAppLog("log", "at pages/index/index.vue:181", this.deviceId, "this.deviceId");
      httpApi.sendLog(this.deviceId, "login", "login");
    },
    onReady() {
      uni.$on("click", () => this.showDrop = false);
    },
    onUnload() {
      uni.$off("click");
    },
    methods: {
      //选中的的游戏机上币口
      toggleP(i) {
        this.pCoinMap = {};
        const idx = this.selectedPs.indexOf(i);
        if (idx > -1)
          this.selectedPs.splice(idx, 1);
        else
          this.selectedPs.push(i);
        this.selectedPs.sort((a, b) => a - b);
      },
      //开始按钮，开始数币上币。如果没有选择上币口弹框提示
      setCoin(n) {
        if (this.counting)
          return;
        this.willInputIcon = n;
      },
      startUseIcon() {
        this.pCoinMap = {};
        if (this.usetype === "icon") {
          if (this.selectedPs.length === 0) {
            uni.showToast({
              title: "请先选择上币口！",
              icon: "none"
            });
            return;
          }
          if (this.counting)
            return;
          this.startCountDown();
        } else if (this.usetype === "card") {
          formatAppLog("log", "at pages/index/index.vue:219", this.willInputIcon, this.cardInfo.coin, "this.willInputIcon , this.coin");
          if (this.selectedPs.length === 0) {
            uni.showToast({
              title: "请先选择上币口！",
              icon: "none"
            });
            return;
          }
          if (this.willInputIcon === 0) {
            uni.showToast({
              title: "请先选择投币数！",
              icon: "none"
            });
            return;
          }
          if (this.willInputIcon > this.cardInfo.coin) {
            uni.showToast({
              title: "账户余额不足！",
              icon: "none"
            });
            return;
          }
          if (this.counting)
            return;
          this.startCountDown();
        }
      },
      /* 实物投币数币 */
      startCountDown() {
        if (this.usetype === "coin") {
          this.willInputIcon = Math.floor(Math.random() * 900) + 100;
        }
        this.alreadyInputIcon = 0;
        this.Distribute();
      },
      /* 分币 */
      Distribute() {
        let timer1 = setInterval(() => {
          let total = this.willInputIcon;
          let sel = this.selectedPs;
          let avg = Math.floor(total / sel.length);
          let left = total % sel.length;
          let result = {};
          sel.forEach((p, idx) => result[p] = avg + (left > idx ? 1 : 0));
          this.pCoinMap = result;
          const pArr = Array.from({
            length: 10
          }, (_, i) => result[i + 1] || 0);
          let detail = pArr.map((n, i) => `P${i + 1}:${n}`).join(" ");
          formatAppLog("log", "at pages/index/index.vue:273", "总币数：", this.willInputIcon, "分币详情：", detail);
          let coinOperatedOrderMessage = this.buildCoinDownFrame(
            this.selectPlayDevices.playDevicesId,
            total,
            pArr
          );
          formatAppLog("log", "at pages/index/index.vue:280", "下发投币报文：", coinOperatedOrderMessage);
          httpApi.sendLog(
            this.deviceId,
            "Order message for inserting coins into the game machine",
            coinOperatedOrderMessage
          );
          if (this.usetype === "icon") {
            this.alreadyInputIcon = this.willInputIcon;
            this.willInputIcon = 0;
            this.selectedPs = [];
          } else if (this.usetype === "card") {
            this.cardInfo.coin = this.cardInfo.coin - this.willInputIcon;
            httpApi.sendLog(this.deviceId, "resetCardInfo", this.cardInfo);
            this.alreadyInputIcon = this.willInputIcon;
            this.willInputIcon = 0;
            this.selectedPs = [];
          }
          clearInterval(timer1);
        }, 50);
      },
      //报文封装:游戏机设备ID,投币总数,游戏机每个上币口的数量
      buildCoinDownFrame(playdeviceId, total, pArr) {
        if (pArr.length !== 10)
          throw new Error("pArr 长度必须是 10");
        if (!Number.isInteger(total) || total < 0)
          throw new Error("total 必须是正整数");
        const macTo6 = (mac = "") => {
          const hex = mac.replace(/[:-]/g, "").padStart(12, "0").slice(0, 12).toLowerCase();
          const u8 = new Uint8Array(6);
          for (let i2 = 0; i2 < 6; i2++)
            u8[i2] = parseInt(hex.substr(i2 * 2, 2), 16);
          return u8;
        };
        const data = new Uint8Array(28);
        let o = 0;
        const seq = Date.now() % 4294967296;
        data[o++] = seq >>> 24 & 255;
        data[o++] = seq >>> 16 & 255;
        data[o++] = seq >>> 8 & 255;
        data[o++] = seq & 255;
        data[o++] = total >>> 24 & 255;
        data[o++] = total >>> 16 & 255;
        data[o++] = total >>> 8 & 255;
        data[o++] = total & 255;
        pArr.forEach((n) => {
          data[o++] = n >>> 8 & 255;
          data[o++] = n & 255;
        });
        const frame = new Uint8Array(1 + 1 + 6 + 1 + 2 + 28 + 1);
        let i = 0;
        frame[i++] = 250;
        frame[i++] = 35;
        macTo6(playdeviceId).forEach((b) => frame[i++] = b);
        frame[i++] = 49;
        frame[i++] = 0;
        frame[i++] = 28;
        data.forEach((b) => frame[i++] = b);
        frame[i++] = 255;
        return Array.from(frame, (b) => b.toString(16).padStart(2, "0").toUpperCase()).join("");
      }
    }
  };
  function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "panel" }, [
      vue.createElementVNode("view", { class: "header" }),
      vue.createElementVNode("view", { class: "body" }, [
        vue.createElementVNode("view", { class: "main" }, [
          vue.createCommentVNode(" 左侧信息区 "),
          vue.withDirectives(vue.createElementVNode(
            "view",
            { class: "left" },
            [
              vue.createElementVNode("view", { class: "info-line" }, [
                vue.createElementVNode("text", { class: "info-title" }, "会员信息")
              ]),
              vue.createCommentVNode(" 第一行 "),
              vue.createElementVNode("view", { class: "info-line" }, [
                vue.createElementVNode("view", { class: "key" }, "姓名："),
                vue.createElementVNode(
                  "view",
                  { class: "value-name" },
                  vue.toDisplayString($data.cardInfo.userName),
                  1
                  /* TEXT */
                )
              ]),
              vue.createCommentVNode(" 第二行 "),
              vue.createElementVNode("view", { class: "info-line" }, [
                vue.createElementVNode("view", { class: "key" }, "代币："),
                vue.createElementVNode(
                  "view",
                  { class: "value-static" },
                  vue.toDisplayString($data.cardInfo.coin),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode("view", { class: "key" }, "彩票："),
                vue.createElementVNode(
                  "view",
                  { class: "value-static" },
                  vue.toDisplayString($data.cardInfo.ticket),
                  1
                  /* TEXT */
                )
              ]),
              vue.createCommentVNode(" 设备下拉 "),
              vue.createElementVNode("view", {
                class: "info-line",
                onClick: _cache[1] || (_cache[1] = vue.withModifiers(() => {
                }, ["stop"]))
              }, [
                vue.createElementVNode("view", { class: "key" }, "设备："),
                vue.createElementVNode(
                  "view",
                  {
                    class: "select-box",
                    onClick: _cache[0] || (_cache[0] = ($event) => $data.showDrop = !$data.showDrop)
                  },
                  vue.toDisplayString($data.selectPlayDevices.name),
                  1
                  /* TEXT */
                ),
                $data.showDrop ? (vue.openBlock(), vue.createElementBlock("view", {
                  key: 0,
                  class: "drop-list"
                }, [
                  (vue.openBlock(true), vue.createElementBlock(
                    vue.Fragment,
                    null,
                    vue.renderList($data.playDevices, (item) => {
                      return vue.openBlock(), vue.createElementBlock("view", {
                        key: item.playDevicesId,
                        class: "drop-item",
                        onClick: ($event) => {
                          $data.selectPlayDevices = item;
                          $data.showDrop = false;
                        }
                      }, vue.toDisplayString(item.name), 9, ["onClick"]);
                    }),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])) : vue.createCommentVNode("v-if", true)
              ]),
              vue.createCommentVNode(" 投币数 "),
              vue.createElementVNode("view", { class: "info-line" }, [
                vue.createElementVNode("view", { class: "key" }, "投币数："),
                vue.withDirectives(vue.createElementVNode("input", {
                  class: "willInputIconNum",
                  type: "number",
                  "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => $data.willInputIcon = $event),
                  disabled: $data.counting,
                  placeholder: "请输入数量"
                }, null, 8, ["disabled"]), [
                  [
                    vue.vModelText,
                    $data.willInputIcon,
                    void 0,
                    { number: true }
                  ]
                ]),
                vue.createElementVNode("button", {
                  class: "start-input-coin-but",
                  onClick: _cache[3] || (_cache[3] = (...args) => $options.startUseIcon && $options.startUseIcon(...args))
                }, "开始")
              ]),
              vue.createCommentVNode(" 已投币 "),
              vue.createElementVNode("view", { class: "info-line" }, [
                vue.createElementVNode("view", { class: "key" }, "已投币："),
                vue.createElementVNode(
                  "view",
                  { class: "value-static" },
                  vue.toDisplayString($data.alreadyInputIcon),
                  1
                  /* TEXT */
                )
              ]),
              vue.createCommentVNode(" 快捷按钮 "),
              vue.createElementVNode("view", { class: "info-line" }, [
                vue.createElementVNode("button", {
                  class: "input-coin-but",
                  onClick: _cache[4] || (_cache[4] = ($event) => $options.setCoin(10))
                }, "10"),
                vue.createElementVNode("button", {
                  class: "input-coin-but",
                  onClick: _cache[5] || (_cache[5] = ($event) => $options.setCoin(50))
                }, "50"),
                vue.createElementVNode("button", {
                  class: "input-coin-but",
                  onClick: _cache[6] || (_cache[6] = ($event) => $options.setCoin(100))
                }, "100")
              ])
            ],
            512
            /* NEED_PATCH */
          ), [
            [vue.vShow, $data.usetype === "card"]
          ]),
          vue.withDirectives(vue.createElementVNode(
            "view",
            { class: "left" },
            [
              vue.createCommentVNode(" 设备下拉 "),
              vue.createElementVNode("view", {
                class: "info-line",
                onClick: _cache[8] || (_cache[8] = vue.withModifiers(() => {
                }, ["stop"]))
              }, [
                vue.createElementVNode("view", { class: "key" }, "设备："),
                vue.createElementVNode(
                  "view",
                  {
                    class: "select-box",
                    onClick: _cache[7] || (_cache[7] = ($event) => $data.showDrop = !$data.showDrop)
                  },
                  vue.toDisplayString($data.selectPlayDevices.name),
                  1
                  /* TEXT */
                ),
                $data.showDrop ? (vue.openBlock(), vue.createElementBlock("view", {
                  key: 0,
                  class: "drop-list"
                }, [
                  (vue.openBlock(true), vue.createElementBlock(
                    vue.Fragment,
                    null,
                    vue.renderList($data.playDevices, (item) => {
                      return vue.openBlock(), vue.createElementBlock("view", {
                        key: item.playDevicesId,
                        class: "drop-item",
                        onClick: ($event) => {
                          $data.selectPlayDevices = item;
                          $data.showDrop = false;
                        }
                      }, vue.toDisplayString(item.name), 9, ["onClick"]);
                    }),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])) : vue.createCommentVNode("v-if", true)
              ]),
              vue.createCommentVNode(" 投币数 "),
              vue.createElementVNode("view", { class: "info-line" }, [
                vue.createElementVNode("view", { class: "key" }, "投币数："),
                vue.createElementVNode(
                  "view",
                  { class: "willInputIconNum" },
                  vue.toDisplayString($data.willInputIcon),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode("button", {
                  class: "start-input-coin-but",
                  onClick: _cache[9] || (_cache[9] = (...args) => $options.startUseIcon && $options.startUseIcon(...args))
                }, "开始")
              ]),
              vue.createCommentVNode(" 已投币 "),
              vue.createElementVNode("view", { class: "info-line" }, [
                vue.createElementVNode("view", { class: "key" }, "已投币："),
                vue.createElementVNode(
                  "view",
                  { class: "value-static" },
                  vue.toDisplayString($data.alreadyInputIcon),
                  1
                  /* TEXT */
                )
              ])
            ],
            512
            /* NEED_PATCH */
          ), [
            [vue.vShow, $data.usetype === "icon"]
          ]),
          vue.createCommentVNode(' <view class="right">\r\n					<button v-for="i in pButtons" :key="i" class="my-btn" :class="{active: selectedPs.includes(i)}"\r\n						@click="toggleP(i)">P{{ i }}</button>\r\n				</view>\r\n				 '),
          vue.createElementVNode("view", { class: "right" }, [
            (vue.openBlock(true), vue.createElementBlock(
              vue.Fragment,
              null,
              vue.renderList($options.pButtons, (i) => {
                return vue.openBlock(), vue.createElementBlock("view", {
                  class: "p-btn-wrapper",
                  key: i
                }, [
                  vue.createElementVNode("button", {
                    class: vue.normalizeClass(["my-btn", { active: $data.selectedPs.includes(i) }]),
                    onClick: ($event) => $options.toggleP(i)
                  }, "P" + vue.toDisplayString(i), 11, ["onClick"]),
                  vue.createCommentVNode(" 红色小气泡 "),
                  vue.withDirectives(vue.createElementVNode(
                    "text",
                    { class: "p-coin-tag" },
                    vue.toDisplayString($data.pCoinMap[i]),
                    513
                    /* TEXT, NEED_PATCH */
                  ), [
                    [vue.vShow, $data.pCoinMap[i]]
                  ])
                ]);
              }),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ])
    ]);
  }
  const PagesIndexIndex = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["render", _sfc_render], ["__scopeId", "data-v-1cf27b2a"], ["__file", "E:/project/CoinMachine/CoinMachine/pages/index/index.vue"]]);
  __definePage("pages/index/index", PagesIndexIndex);
  const _sfc_main = {
    onLaunch: function() {
      plus.screen.lockOrientation("landscape-primary");
      plus.navigator.setFullscreen(true);
    },
    onShow: function() {
      formatAppLog("log", "at App.vue:8", "App Show");
    },
    onHide: function() {
      formatAppLog("log", "at App.vue:11", "App Hide");
    }
  };
  const App = /* @__PURE__ */ _export_sfc(_sfc_main, [["__file", "E:/project/CoinMachine/CoinMachine/App.vue"]]);
  function createApp() {
    const app = vue.createVueApp(App);
    return {
      app
    };
  }
  const { app: __app__, Vuex: __Vuex__, Pinia: __Pinia__ } = createApp();
  uni.Vuex = __Vuex__;
  uni.Pinia = __Pinia__;
  __app__.provide("__globalStyles", __uniConfig.styles);
  __app__._component.mpType = "app";
  __app__._component.render = () => {
  };
  __app__.mount("#app");
})(Vue);
