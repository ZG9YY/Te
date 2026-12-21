const GAME_CONFIG = {
    // 1. 转盘奖品配置（6项，纯白与浅灰半透明交替，文字统一浅灰 #8E8E93）
    prizes: [
        {
            id: 1,
            name: "蛋糕一个",
            image: "img/cake.png",
            probability: 25,
            color: "rgba(255, 255, 255, 0.82)",
            textColor: "#8E8E93",
            tip: "哇塞真厉害恭喜抽到蛋糕一个，凭此截屏联系我兑奖！",
            autoNextDelay: 3000,     // 弹窗显示 3 秒后自动消失
            triggerGrandQuest: true  // 触发“获得一次领取大奖的机会”连环流程
        },
        {
            id: 2,
            name: "生巧福团",
            image: "img/shengqiao.png",
            probability: 20,
            color: "rgba(242, 242, 247, 0.48)",
            textColor: "#8E8E93",
            tip: "恭喜抽到生巧福团，凭此截屏联系哥哥兑奖"
        },
        {
            id: 3,
            name: "雪碧",
            image: "img/sprite.png",
            probability: 20,
            color: "rgba(255, 255, 255, 0.82)",
            textColor: "#8E8E93",
            tip: "恭喜抽到雪碧，凭此截屏联系哥哥兑奖"
        },
        {
            id: 4,
            name: "隐藏奖励",
            image: "img/gift.png",
            probability: 5,
            color: "rgba(242, 242, 247, 0.48)",
            textColor: "#8E8E93",
            isHiddenGift: true,
            tip: "不可思议！你触发了隐藏奖励！"
        },
        {
            id: 5,
            name: "微信红包",
            image: "img/redpacket.png",
            probability: 15,
            color: "rgba(255, 255, 255, 0.82)",
            textColor: "#8E8E93",
            tip: "恭喜抽到微信红包，凭此截屏联系我兑奖"
        },
        {
            id: 6,
            name: "再来一次",
            image: "img/again.png",
            probability: 15,
            color: "rgba(242, 242, 247, 0.48)",
            textColor: "#8E8E93",
            tip: "可惜没抽到哦，点击再来一次"
        }
    ],

    // 2. 指定次数内定设置（第1次再来一次、第2次再来一次、第3次蛋糕一个）
    fixedDraws: {
        1: 6,
        2: 6,
        3: 1
    },

    // 3. 大奖连环挑战配置（已移除题目）
    grandQuest: {
        timeLimit: 5,
        inviteTitle: "获得一次领取大奖的机会",
        inviteMessage: "是否接受",
        rulesTitle: "挑战说明",
        rulesMessage: "你只需要在五秒内回答正确的五道题目回答成功即可获得奖励点击确认开始回答",
        wrongMessage: "你答错了哦",
        timeoutMessage: "时间到啦，你答错了哦",
        successTitle: "真棒",
        successMessage: "真棒，给你的大奖是蛋糕，凭此截图联系哥哥兑奖",
        questions: []
    }
};