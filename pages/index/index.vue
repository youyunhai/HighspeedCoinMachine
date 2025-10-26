<template>
	<view class="panel">
		<view class="header"></view>

		<view class="body">
			<view class="main">
				<!-- 左侧信息区 -->
				<view class="left" v-show="usetype==='card'">
					<view class="info-line">
						<text class="info-title">会员信息</text>
					</view>

					<!-- 第一行 -->
					<view class="info-line">
						<view class="key">姓名：</view>
						<view class="value-name">{{ cardInfo.userName }}</view>
					</view>

					<!-- 第二行 -->
					<view class="info-line">
						<view class="key">代币：</view>
						<view class="value-static">{{ cardInfo.coin }}</view>
						<view class="key">彩票：</view>
						<view class="value-static">{{cardInfo. ticket }}</view>
					</view>

					<!-- 设备下拉 -->
					<view class="info-line" @click.stop>
						<view class="key">设备：</view>
						<view class="select-box" @click="showDrop=!showDrop">
							{{ selectPlayDevices.name }}
						</view>
						<view class="drop-list" v-if="showDrop">
							<view v-for="item in playDevices" :key="item.playDevicesId" class="drop-item"
								@click="selectPlayDevices=item; showDrop=false">
								{{ item.name }}
							</view>
						</view>
					</view>

					<!-- 投币数 -->
					<view class="info-line">
						<view class="key">投币数：</view>
						<input class="willInputIconNum" type="number" v-model.number="willInputIcon"
							:disabled="counting" placeholder="请输入数量" />
						<button class="start-input-coin-but" @click="startUseIcon">开始</button>
					</view>

					<!-- 已投币 -->
					<view class="info-line">
						<view class="key">已投币：</view>
						<view class="value-static">{{ alreadyInputIcon }}</view>
					</view>

					<!-- 快捷按钮 -->
					<view class="info-line">
						<button class="input-coin-but" @click="setCoin(10)">10</button>
						<button class="input-coin-but" @click="setCoin(50)">50</button>
						<button class="input-coin-but" @click="setCoin(100)">100</button>
					</view>
				</view>
				<view class="left" v-show="usetype==='icon'">
					<!-- 设备下拉 -->
					<view class="info-line" @click.stop>
						<view class="key">设备：</view>
						<view class="select-box" @click="showDrop=!showDrop">
							{{ selectPlayDevices.name }}
						</view>
						<view class="drop-list" v-if="showDrop">
							<view v-for="item in playDevices" :key="item.playDevicesId" class="drop-item"
								@click="selectPlayDevices=item; showDrop=false">
								{{ item.name }}
							</view>
						</view>
					</view>

					<!-- 投币数 -->
					<view class="info-line">
						<view class="key">投币数：</view>
						<view class="willInputIconNum">{{ willInputIcon }}</view>
						<button class="start-input-coin-but" @click="startUseIcon">开始</button>
					</view>

					<!-- 已投币 -->
					<view class="info-line">
						<view class="key">已投币：</view>
						<view class="value-static">{{ alreadyInputIcon }}</view>
					</view>
				</view>

				<!-- <view class="right">
					<button v-for="i in pButtons" :key="i" class="my-btn" :class="{active: selectedPs.includes(i)}"
						@click="toggleP(i)">P{{ i }}</button>
				</view>
				 -->
				<view class="right">
					<view class="p-btn-wrapper" v-for="i in pButtons" :key="i">
						<button class="my-btn" :class="{active: selectedPs.includes(i)}"
							@click="toggleP(i)">P{{ i }}</button>

						<!-- 红色小气泡 -->
						<text v-show="pCoinMap[i]" class="p-coin-tag">{{ pCoinMap[i] }}</text>
					</view>
				</view>

			</view>
		</view>
	</view>
</template>

<script>
	import httpApi from '../../utils/httpApi.js'
	import MACaddress from '../../utils/macAddress.js'

	export default {
		data() {
			return {
				//接入数据
				//投币方式
				usetype: 'card', // card 刷卡,icon 投币
				//玩家信息
				cardInfo: {
					userName: '1号玩家',
					coin: 7349,
					ticket: 8429,
				},


				deviceId: '', //投币机ID,通过getStorageSync或mac地址读取
				//游戏设备
				playDevices: [{
						name: '疯狂魔鬼城', //游戏名称
						playDevicesId: '08002700AEA1', //游戏机ID
						PNum: 10, //游戏机投币口数量
					},
					{
						name: '摇钱树', //游戏名称
						playDevicesId: '08002700AEA2', //游戏机ID
						PNum: 8, //游戏机投币口数量
					},
					{
						name: '游戏3', //游戏名称
						playDevicesId: '08002700AEA3', //游戏机ID
						PNum: 3, //游戏机投币口数量
					},
				],

				//选中的游戏设备
				selectPlayDevices: {
					name: '疯狂魔鬼城', //游戏名称
					playDevicesId: '08002700AEA1', //游戏机ID
					PNum: 10, //游戏机投币口数量
				},
				//变量
				willInputIcon: 0, //要投出去的币的数量	
				alreadyInputIcon: 0, //已投币

				//游戏名称下拉选项
				showDrop: false, // 下拉列表开关
				selectedPs: [], // 选中的口 例:[1,3,7]
				pCoinMap: {},

				counting: false, // 是否正在数币
				tmpCount: 0, // 倒计时剩余币数
			};
		},
		computed: {
			pButtons() {
				return Array.from({
					length: this.selectPlayDevices.PNum
				}, (_, i) => i + 1)
			}
		},
		onShow() {
			//投币机登录消息 有id用id,没id用mac地址 12位16进制的deviceId
			this.deviceId = uni.getStorageSync('deviceId')
			if (!this.deviceId) {
				this.deviceId = MACaddress.MACaddress()
				uni.setStorageSync('deviceId', this.deviceId)
			}
			console.log(this.deviceId, "this.deviceId")
			httpApi.sendLog(this.deviceId, 'login', 'login')
		},
		onReady() {
			// 点任意地方收起下拉
			uni.$on('click', () => (this.showDrop = false));
		},
		onUnload() {
			uni.$off('click');
		},
		methods: {
			//选中的的游戏机上币口
			toggleP(i) {
				this.pCoinMap = {};
				const idx = this.selectedPs.indexOf(i);
				if (idx > -1) this.selectedPs.splice(idx, 1); // 取消
				else this.selectedPs.push(i); // 选中
				this.selectedPs.sort((a, b) => a - b); // 按口序号升序
				// console.log('当前选中:', this.selectedPs); // 调试用
			},
			//开始按钮，开始数币上币。如果没有选择上币口弹框提示
			setCoin(n) {
				if (this.counting) return; // 投币过程中不让改
				this.willInputIcon = n;
			},
			startUseIcon() {
				this.pCoinMap = {};
				if (this.usetype === "icon") {
					if (this.selectedPs.length === 0) {
						uni.showToast({
							title: '请先选择上币口！',
							icon: 'none'
						});
						return;
					}
					if (this.counting) return; // 防止重复点击
					this.startCountDown();
				} else if (this.usetype === "card") {
					console.log(this.willInputIcon, this.cardInfo.coin, "this.willInputIcon , this.coin")
					if (this.selectedPs.length === 0) {
						uni.showToast({
							title: '请先选择上币口！',
							icon: 'none'
						});
						return;
					}
					if (this.willInputIcon === 0) {
						uni.showToast({
							title: '请先选择投币数！',
							icon: 'none'
						});
						return;
					}
					if (this.willInputIcon > this.cardInfo.coin) {
						uni.showToast({
							title: '账户余额不足！',
							icon: 'none'
						});
						return;
					}
					if (this.counting) return; // 防止重复点击
					this.startCountDown();
				}
			},
			/* 实物投币数币 */
			startCountDown() {
				// await 等待数完币的数量
				if (this.usetype === "coin") {
					this.willInputIcon = Math.floor(Math.random() * 900) + 100; // 100-999 随机
				}
				this.alreadyInputIcon = 0
				this.Distribute()
			},

			/* 分币 */
			Distribute() {
				//数字变化过程显示用了setInterval
				let timer1 = setInterval(() => {
					let total = this.willInputIcon;
					let sel = this.selectedPs;
					let avg = Math.floor(total / sel.length);
					let left = total % sel.length;
					let result = {};
					sel.forEach((p, idx) => result[p] = avg + (left > idx ? 1 : 0));

					this.pCoinMap = result;
					// 拼 10 通道数组（P1~P10）
					const pArr = Array.from({
						length: 10
					}, (_, i) => result[i + 1] || 0)
					/* 打印每个通道分币结果 */
					let detail = pArr.map((n, i) => `P${i + 1}:${n}`).join(' ')
					console.log('总币数：', this.willInputIcon, '分币详情：', detail)

					// 调用封装函数
					let coinOperatedOrderMessage = this.buildCoinDownFrame(this.selectPlayDevices.playDevicesId,
						total, pArr)

					// 打印/发送
					console.log('下发投币报文：', coinOperatedOrderMessage)
					httpApi.sendLog(this.deviceId, 'Order message for inserting coins into the game machine',
						coinOperatedOrderMessage)
					// 本地状态复位
					if (this.usetype === "icon") {
						this.alreadyInputIcon = this.willInputIcon;
						this.willInputIcon = 0;
						this.selectedPs = []
					} else if (this.usetype === "card") {
						this.cardInfo.coin = this.cardInfo.coin - this.willInputIcon; //扣除账户余额
						//传出信息
						httpApi.sendLog(this.deviceId, 'resetCardInfo', this.cardInfo)
						// reset coin //修改账户余额
						this.alreadyInputIcon = this.willInputIcon;
						this.willInputIcon = 0;
						this.selectedPs = []

					}
					clearInterval(timer1)
				}, 50)
			},
			//报文封装:游戏机设备ID,投币总数,游戏机每个上币口的数量
			buildCoinDownFrame(playdeviceId, total, pArr) {
				/* ---------- 参数检查 ---------- */
				if (pArr.length !== 10) throw new Error('pArr 长度必须是 10');
				if (!Number.isInteger(total) || total < 0) throw new Error('total 必须是正整数');

				/* ---------- 工具：字符串 MAC → 6 字节 Uint8Array ---------- */
				const macTo6 = (mac = '') => {
					const hex = mac.replace(/[:-]/g, '').padStart(12, '0').slice(0, 12).toLowerCase();
					const u8 = new Uint8Array(6); // ← 加这一行
					for (let i = 0; i < 6; i++) u8[i] = parseInt(hex.substr(i * 2, 2), 16);
					return u8;
				};

				/* ---------- 28 字节数据区 ---------- */
				const data = new Uint8Array(28);
				let o = 0;
				const seq = Date.now() % 0x100000000; // 4 字节流水号

				/* 1. 流水号 大端 */
				data[o++] = (seq >>> 24) & 0xFF;
				data[o++] = (seq >>> 16) & 0xFF;
				data[o++] = (seq >>> 8) & 0xFF;
				data[o++] = seq & 0xFF;

				/* 2. 总币数 大端 */
				data[o++] = (total >>> 24) & 0xFF;
				data[o++] = (total >>> 16) & 0xFF;
				data[o++] = (total >>> 8) & 0xFF;
				data[o++] = total & 0xFF;

				/* 3. 10 通道 每通道 2 字节 大端 */
				pArr.forEach(n => {
					data[o++] = (n >>> 8) & 0xFF;
					data[o++] = n & 0xFF;
				});

				/* ---------- 整帧组装 ---------- */
				const frame = new Uint8Array(1 + 1 + 6 + 1 + 2 + 28 + 1);
				let i = 0;
				frame[i++] = 0xFA; // 帧头
				frame[i++] = 0x23; // 版本
				macTo6(playdeviceId).forEach(b => frame[i++] = b); // 6 字节设备号
				frame[i++] = 0x31; // 命令字
				frame[i++] = 0x00; // 数据长度高
				frame[i++] = 0x1C; // 数据长度低（28）
				data.forEach(b => frame[i++] = b); // 28 字节数据
				frame[i++] = 0xFF; // 帧尾

				/* ---------- 返回十六进制字符串 ---------- */
				return Array.from(frame, b => b.toString(16).padStart(2, '0').toUpperCase()).join('');
			}
		}
	};
</script>

<style scoped>
	/* ===== 布局框架 ===== */
	.panel {
		width: 100vw;
		height: 100vh
	}

	.header {
		width: 100vw;
		height: 10vh;
		background: #196AB3
	}

	.body {
		width: 100vw;
		height: 90vh;
		background: #01BAF0
	}

	.main {
		width: 90vw;
		height: 80vh;
		background: #29C0DB;
		position: absolute;
		top: 15vh;
		right: 5vw;
		border-radius: 3vw;
		border: .8vw solid #A1D4E4
	}

	/* ===== 右侧 P 按钮 ===== */
	.right {
		width: 40vw;
		position: absolute;
		right: 2vw;
		top: 3vh;
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-content: flex-start;
		gap: 4vh 2vw;
		padding: 20rpx;
		box-sizing: border-box
	}

	.my-btn {
		width: 15vw;
		height: 10vh;
		font-size: 3vw;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 1vw;
		background: #DAECEE
	}

	.p-btn-wrapper {
		position: relative;
		width: 15vw;
		height: 10vh;
	}

	.p-coin-tag {
		position: absolute;
		right: 0;
		bottom: 0;
		color: #1539c3;
		font-size: 2vw;
		line-height: 3.2vw;
		padding: 0 1vw;
		border-radius: 1vw;
		min-width: 3.5vw;
		text-align: center;
	}

	.my-btn.active {
		background: #ff9800;
		color: #fff;
	}

	/* ===== 左侧信息区 ===== */
	.left {
		width: 45vw;
		height: 75vh;
		box-sizing: border-box;
		overflow-y: auto;
		-webkit-overflow-scrolling: touch
	}

	.info-title {
		font-size: 3vw;
		color: #000
	}

	.info-line {
		width: 100%;
		height: 13%;
		display: flex;
		align-items: center;
		position: relative
	}

	.key {
		width: 19%;
		font-size: 2vw;
		flex-shrink: 0;
		/* 保证不压缩 */
	}



	.value-name {
		font-size: 2vw;
		flex: 1;
		/* 占剩余宽度 */
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
		/* 默认先省略号 */
	}

	/* 超长才跑 */
	.value-name.scroll {
		display: inline-block;
		/* 必须行内块才能撑开 */
		padding-left: 100%;
		/* 起点在右侧外 */
		animation: marquee 6s linear infinite;
		text-overflow: clip;
		/* 去掉省略号 */
	}

	@keyframes marquee {
		0% {
			transform: translateX(0);
		}

		100% {
			transform: translateX(-100%);
		}
	}

	.value-static {
		width: 35%;
		font-size: 2vw
	}

	/* ===== 投币/按钮 ===== */
	.input-coin-but {
		width: 13vw;
		height: 8vh;
		font-size: 3vw;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 1vw;
		background: #C00000;
		color: #fff
	}

	.start-input-coin-but {
		width: 10vw;
		height: 6vh;
		font-size: 3vw;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 1vw;
		background: #C00000;
		color: #fff
	}

	.willInputIconNum {
		width: 23vw;
		height: 6vh;
		font-size: 3vw;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 1vw;
		background: #DAECEE
	}

	/* ===== 下拉选择 ===== */
	.select-box {
		width: 35vw;
		height: 6vh;
		font-size: 2.5vw;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 1vw;
		background: #DAECEE;
		position: relative
	}

	.drop-list {
		position: absolute;
		top: 80%;
		left: 8vw;
		width: 79%;
		max-height: 30vh;
		overflow-y: auto;
		background: #DAECEE;
		border: 1px solid #ccc;
		border-radius: 1vw;
		z-index: 999
	}

	.drop-item {
		padding: 2vh 2vw;
		font-size: 2.3vw;
		border-bottom: 1px solid #eee
	}

	.drop-item:last-child {
		border: none
	}
</style>