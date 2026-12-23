// 本文件由筛选后的 free-exercise-db（Unlicense）数据生成并翻译，共 120 个健身房常用动作。
// 动作目录名即动作 id，图片位于 public/media/exercises/<id>/0.jpg | 1.jpg。
import type { Exercise } from './types';

export const EXERCISE_SEED: Exercise[] = [
  {
    "id": "Barbell_Bench_Press_-_Medium_Grip",
    "name": "杠铃卧推",
    "nameEn": "Barbell Bench Press - Medium Grip",
    "primaryMuscle": "chest",
    "secondaryMuscles": [
      "shoulders",
      "triceps"
    ],
    "equipmentId": "eq_bench",
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "平躺卧推凳，双脚踩实地面，肩胛收紧下沉",
      "握距略宽于肩，控制杠铃下放至胸部中下沿",
      "胸部发力推起至手臂接近伸直"
    ],
    "tips": [
      "下放时大臂与躯干夹角约 60 度",
      "不要弹胸借力"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 11
  },
  {
    "id": "Barbell_Incline_Bench_Press_-_Medium_Grip",
    "name": "杠铃上斜卧推",
    "nameEn": "Barbell Incline Bench Press - Medium Grip",
    "primaryMuscle": "chest",
    "secondaryMuscles": [
      "shoulders",
      "triceps"
    ],
    "equipmentId": "eq_bench",
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "卧推凳调至 30-45 度，肩胛后缩贴紧靠背",
      "杠铃下放至锁骨下方，前臂保持垂直",
      "上胸发力推起，顶端不锁死肘关节"
    ],
    "tips": [
      "角度不要超过 45 度",
      "避免腰部过度反弓"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 18
  },
  {
    "id": "Dumbbell_Bench_Press",
    "name": "哑铃平板卧推",
    "nameEn": "Dumbbell Bench Press",
    "primaryMuscle": "chest",
    "secondaryMuscles": [
      "shoulders",
      "triceps"
    ],
    "equipmentId": "eq_dumbbell",
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "双手持哑铃躺平，肩胛收紧，哑铃位于胸部两侧",
      "向上推起至手臂伸直，哑铃略微靠拢",
      "控制下放至大臂略低于身体"
    ],
    "tips": [
      "手腕保持中立",
      "下放时感受胸大肌拉伸"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 5
  },
  {
    "id": "Incline_Dumbbell_Press",
    "name": "上斜哑铃卧推",
    "nameEn": "Incline Dumbbell Press",
    "primaryMuscle": "chest",
    "secondaryMuscles": [
      "shoulders",
      "triceps"
    ],
    "equipmentId": "eq_dumbbell",
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "靠背调至 30-45 度，哑铃置于锁骨上方",
      "向上推起并略微向内靠拢",
      "缓慢下放至胸部两侧充分拉伸"
    ],
    "tips": [
      "肘部略低于肩线即可",
      "全程保持肩胛稳定"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 12
  },
  {
    "id": "Dumbbell_Flyes",
    "name": "哑铃飞鸟",
    "nameEn": "Dumbbell Flyes",
    "primaryMuscle": "chest",
    "secondaryMuscles": [],
    "equipmentId": "eq_dumbbell",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "平躺持哑铃于胸部上方，掌心相对，肘部微屈",
      "双臂向两侧画弧打开至胸部有拉伸感",
      "胸内侧发力夹回至起始位"
    ],
    "tips": [
      "肘角固定，不要变成卧推",
      "选择可控的轻重量"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 19
  },
  {
    "id": "Incline_Dumbbell_Flyes",
    "name": "上斜哑铃飞鸟",
    "nameEn": "Incline Dumbbell Flyes",
    "primaryMuscle": "chest",
    "secondaryMuscles": [
      "shoulders"
    ],
    "equipmentId": "eq_dumbbell",
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "凳面调至 30 度，哑铃举于上胸上方",
      "微屈肘向两侧展开，感受上胸拉伸",
      "夹胸还原，保持持续张力"
    ],
    "tips": [
      "打开幅度以肩部舒适为准"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 6
  },
  {
    "id": "Butterfly",
    "name": "蝴蝶机夹胸",
    "nameEn": "Butterfly",
    "primaryMuscle": "chest",
    "secondaryMuscles": [],
    "equipmentId": "eq_pec_deck",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "调整座椅使手把与胸同高，上背贴紧靠垫",
      "双臂微屈向中间夹拢，顶峰停顿",
      "缓慢打开至胸部有拉伸感"
    ],
    "tips": [
      "保持沉肩，不要耸肩",
      "回放时控制速度"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 13
  },
  {
    "id": "Cable_Crossover",
    "name": "绳索夹胸",
    "nameEn": "Cable Crossover",
    "primaryMuscle": "chest",
    "secondaryMuscles": [
      "shoulders"
    ],
    "equipmentId": "eq_cable",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "滑轮调至高位或中位，双手握把向前一步站稳",
      "手肘微屈，双臂向身体前方画弧夹拢",
      "控制回放至胸部充分拉伸"
    ],
    "tips": [
      "躯干略前倾，核心收紧",
      "全程保持肘角不变"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 0
  },
  {
    "id": "Dips_-_Chest_Version",
    "name": "双杠臂屈伸（胸）",
    "nameEn": "Dips - Chest Version",
    "primaryMuscle": "chest",
    "secondaryMuscles": [
      "shoulders",
      "triceps"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 2,
    "instructions": [
      "双手撑杠，身体略前倾，双腿微屈交叉",
      "屈肘下放至肩略低于肘，感受胸部拉伸",
      "胸与三头发力撑起至手臂伸直"
    ],
    "tips": [
      "身体前倾更多刺激胸部",
      "下放不要过深伤肩"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 7
  },
  {
    "id": "Pushups",
    "name": "俯卧撑",
    "nameEn": "Pushups",
    "primaryMuscle": "chest",
    "secondaryMuscles": [
      "shoulders",
      "triceps"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "双手略宽于肩撑地，身体成一条直线",
      "屈肘下放至胸部接近地面",
      "推起还原，核心全程收紧"
    ],
    "tips": [
      "不要塌腰或撅臀",
      "肘部朝斜后方打开"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 14
  },
  {
    "id": "Wide-Grip_Lat_Pulldown",
    "name": "宽握高位下拉",
    "nameEn": "Wide-Grip Lat Pulldown",
    "primaryMuscle": "back",
    "secondaryMuscles": [
      "biceps",
      "shoulders"
    ],
    "equipmentId": "eq_lat_pulldown",
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "调整护垫固定大腿，双手宽握横杆",
      "沉肩收紧肩胛，将横杆拉至上胸",
      "控制回放至手臂接近伸直"
    ],
    "tips": [
      "身体微微后仰，不要大幅摇摆",
      "回放保持背部张力"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 1
  },
  {
    "id": "Pullups",
    "name": "引体向上",
    "nameEn": "Pullups",
    "primaryMuscle": "back",
    "secondaryMuscles": [
      "biceps"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "双手正握单杠略宽于肩，身体自然悬垂",
      "沉肩屈肘，将身体拉起至下巴过杠",
      "控制下放至手臂接近伸直"
    ],
    "tips": [
      "避免摆腿借力",
      "拉不动可借助弹力带"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 8
  },
  {
    "id": "Bent_Over_Barbell_Row",
    "name": "杠铃俯身划船",
    "nameEn": "Bent Over Barbell Row",
    "primaryMuscle": "back",
    "secondaryMuscles": [
      "biceps",
      "shoulders"
    ],
    "equipmentId": "eq_squat_rack",
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "屈髋俯身约 45 度，背部挺直，双手正握杠铃",
      "沿大腿方向将杠铃拉向腹部，顶峰夹背",
      "缓慢下放至手臂伸直"
    ],
    "tips": [
      "腰背保持中立，不要圆背",
      "不要用身体起伏借力"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 15
  },
  {
    "id": "One-Arm_Dumbbell_Row",
    "name": "单臂哑铃划船",
    "nameEn": "One-Arm Dumbbell Row",
    "primaryMuscle": "back",
    "secondaryMuscles": [
      "biceps",
      "shoulders"
    ],
    "equipmentId": "eq_dumbbell",
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "一手一膝撑凳，另一手持哑铃自然下垂",
      "沿髋部方向将哑铃拉向腰侧",
      "顶峰收缩后控制下放"
    ],
    "tips": [
      "躯干保持稳定不要旋转",
      "肘部贴近身体"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 2
  },
  {
    "id": "Seated_Cable_Rows",
    "name": "坐姿绳索划船",
    "nameEn": "Seated Cable Rows",
    "primaryMuscle": "back",
    "secondaryMuscles": [
      "biceps",
      "shoulders"
    ],
    "equipmentId": "eq_seated_row",
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "坐稳双脚踩踏板，挺胸握住把手",
      "将把手拉向腹部，肩胛向后夹紧",
      "缓慢回放至手臂伸直"
    ],
    "tips": [
      "避免身体前后晃动",
      "下背保持挺直"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 9
  },
  {
    "id": "T-Bar_Row_with_Handle",
    "name": "T 杠划船",
    "nameEn": "T-Bar Row with Handle",
    "primaryMuscle": "back",
    "secondaryMuscles": [
      "biceps"
    ],
    "equipmentId": "eq_squat_rack",
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "跨站于 T 杠上方，屈髋俯身握紧把手",
      "背部发力将杠铃拉向胸腹之间",
      "控制下放至手臂伸展"
    ],
    "tips": [
      "膝盖微屈稳定下盘",
      "不要借腰部猛甩"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 16
  },
  {
    "id": "Straight-Arm_Pulldown",
    "name": "直臂下压",
    "nameEn": "Straight-Arm Pulldown",
    "primaryMuscle": "back",
    "secondaryMuscles": [],
    "equipmentId": "eq_cable",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "面对绳索站立，双手略宽于肩握直杆，手臂伸直",
      "沉肩用背阔肌将横杆下压至大腿前",
      "控制上抬至手臂过头，保持张力"
    ],
    "tips": [
      "肘部微屈但角度固定",
      "不要耸肩代偿"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 3
  },
  {
    "id": "Barbell_Deadlift",
    "name": "杠铃硬拉",
    "nameEn": "Barbell Deadlift",
    "primaryMuscle": "back",
    "secondaryMuscles": [
      "calves",
      "forearms"
    ],
    "equipmentId": "eq_squat_rack",
    "mechanic": "compound",
    "difficulty": 2,
    "instructions": [
      "双脚与髋同宽，杠铃贴近小腿，屈髋屈膝握杠",
      "挺胸收背，脚蹬地伸髋站起，杠铃贴腿上升",
      "站立锁定后沿腿控制下放"
    ],
    "tips": [
      "全程保持背部中立",
      "杠铃尽量贴近身体"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 10
  },
  {
    "id": "Barbell_Shrug",
    "name": "杠铃耸肩",
    "nameEn": "Barbell Shrug",
    "primaryMuscle": "back",
    "secondaryMuscles": [],
    "equipmentId": "eq_squat_rack",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "站姿双手正握杠铃，手臂自然下垂",
      "斜方肌发力将双肩向耳朵方向耸起",
      "顶峰停顿后缓慢下放"
    ],
    "tips": [
      "不要屈肘提拉",
      "避免转动肩关节"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 17
  },
  {
    "id": "Hyperextensions_Back_Extensions",
    "name": "山羊挺身",
    "nameEn": "Hyperextensions (Back Extensions)",
    "primaryMuscle": "back",
    "secondaryMuscles": [
      "glutes",
      "hamstrings"
    ],
    "equipmentId": null,
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "俯卧于罗马椅，髋部位于垫边，双脚固定",
      "下背发力将躯干抬起至身体成一条直线",
      "控制下放至躯干自然弯曲"
    ],
    "tips": [
      "顶端不要过度反弓",
      "动作缓慢有控制"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 4
  },
  {
    "id": "Seated_Dumbbell_Press",
    "name": "坐姿哑铃推肩",
    "nameEn": "Seated Dumbbell Press",
    "primaryMuscle": "shoulders",
    "secondaryMuscles": [
      "triceps"
    ],
    "equipmentId": "eq_dumbbell",
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "靠背凳坐直，哑铃置于肩侧，掌心朝前",
      "向上推起哑铃至手臂接近伸直",
      "缓慢下放至哑铃与耳同高"
    ],
    "tips": [
      "不要过度后仰借力",
      "核心收紧稳定躯干"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 11
  },
  {
    "id": "Standing_Military_Press",
    "name": "站姿杠铃推举",
    "nameEn": "Standing Military Press",
    "primaryMuscle": "shoulders",
    "secondaryMuscles": [
      "triceps"
    ],
    "equipmentId": "eq_squat_rack",
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "站姿握杠置于锁骨前，握距略宽于肩",
      "收紧核心与臀部，将杠铃垂直推过头顶",
      "控制下放至锁骨位置"
    ],
    "tips": [
      "避免腰部过度后仰",
      "杠铃贴近面部垂直移动"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 18
  },
  {
    "id": "Arnold_Dumbbell_Press",
    "name": "阿诺德推举",
    "nameEn": "Arnold Dumbbell Press",
    "primaryMuscle": "shoulders",
    "secondaryMuscles": [
      "triceps"
    ],
    "equipmentId": "eq_dumbbell",
    "mechanic": "compound",
    "difficulty": 2,
    "instructions": [
      "坐姿持哑铃于胸前，掌心朝内",
      "推起过程中旋转手腕至掌心朝前",
      "缓慢下放并旋回起始位"
    ],
    "tips": [
      "旋转顺滑，不要甩动",
      "重量适中保证控制"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 5
  },
  {
    "id": "Machine_Shoulder_Military_Press",
    "name": "器械推肩",
    "nameEn": "Machine Shoulder (Military) Press",
    "primaryMuscle": "shoulders",
    "secondaryMuscles": [
      "triceps"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "调整座椅使握把与肩同高，背部贴紧靠垫",
      "向上推起至手臂接近伸直",
      "控制下放至大臂与地面平行"
    ],
    "tips": [
      "肘部不要锁死",
      "保持沉肩不耸肩"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 12
  },
  {
    "id": "Side_Lateral_Raise",
    "name": "哑铃侧平举",
    "nameEn": "Side Lateral Raise",
    "primaryMuscle": "shoulders",
    "secondaryMuscles": [],
    "equipmentId": "eq_dumbbell",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "站姿双手持哑铃于体侧，肘部微屈",
      "向两侧抬起哑铃至与肩同高",
      "缓慢下放，保持三角肌张力"
    ],
    "tips": [
      "不要耸肩借力",
      "小重量多次数效果更好"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 19
  },
  {
    "id": "Front_Dumbbell_Raise",
    "name": "哑铃前平举",
    "nameEn": "Front Dumbbell Raise",
    "primaryMuscle": "shoulders",
    "secondaryMuscles": [],
    "equipmentId": "eq_dumbbell",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "站姿双手持哑铃于大腿前侧，掌心朝内",
      "交替或同时向前抬起至肩同高",
      "控制下放至起始位"
    ],
    "tips": [
      "躯干保持稳定不要后仰",
      "抬到肩高即可"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 6
  },
  {
    "id": "Reverse_Flyes",
    "name": "哑铃反向飞鸟",
    "nameEn": "Reverse Flyes",
    "primaryMuscle": "shoulders",
    "secondaryMuscles": [],
    "equipmentId": "eq_dumbbell",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "屈髋俯身，背部挺直，双手持哑铃于体下",
      "肘部微屈向两侧抬起至与肩同高",
      "缓慢下放还原"
    ],
    "tips": [
      "专注后束发力不要耸肩",
      "重量宜轻不宜重"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 13
  },
  {
    "id": "Seated_Bent-Over_Rear_Delt_Raise",
    "name": "坐姿俯身反向飞鸟",
    "nameEn": "Seated Bent-Over Rear Delt Raise",
    "primaryMuscle": "shoulders",
    "secondaryMuscles": [],
    "equipmentId": "eq_dumbbell",
    "mechanic": "isolation",
    "difficulty": 2,
    "instructions": [
      "坐于凳边俯身，胸口靠近大腿，双手持哑铃",
      "双臂向两侧后上方抬起至肩高",
      "顶峰收缩后缓慢下放"
    ],
    "tips": [
      "避免晃动躯干",
      "想象用手肘带动"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 0
  },
  {
    "id": "Face_Pull",
    "name": "绳索面拉",
    "nameEn": "Face Pull",
    "primaryMuscle": "shoulders",
    "secondaryMuscles": [
      "back"
    ],
    "equipmentId": "eq_cable",
    "mechanic": "compound",
    "difficulty": 2,
    "instructions": [
      "绳索调至面部高度，双手对握绳索后退站定",
      "将绳索拉向面部，双肘向外展开",
      "控制回放至手臂伸展"
    ],
    "tips": [
      "肩胛后缩感受后束发力",
      "不要用腰部后仰拉"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 7
  },
  {
    "id": "Upright_Barbell_Row",
    "name": "杠铃直立划船",
    "nameEn": "Upright Barbell Row",
    "primaryMuscle": "shoulders",
    "secondaryMuscles": [
      "back"
    ],
    "equipmentId": "eq_squat_rack",
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "站姿双手正握杠铃，握距略窄于肩",
      "沉肩将杠铃贴近身体上提至锁骨位置",
      "缓慢下放还原"
    ],
    "tips": [
      "肘部带动向上提拉",
      "肩部不适时降低幅度"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 14
  },
  {
    "id": "Barbell_Curl",
    "name": "杠铃弯举",
    "nameEn": "Barbell Curl",
    "primaryMuscle": "biceps",
    "secondaryMuscles": [
      "forearms"
    ],
    "equipmentId": "eq_squat_rack",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "站姿双手与肩同宽握杠，大臂贴近体侧",
      "屈肘将杠铃弯举至肩前，顶峰收缩",
      "控制下放至手臂接近伸直"
    ],
    "tips": [
      "大臂固定不要前后摆动",
      "避免用腰部借力"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 1
  },
  {
    "id": "EZ-Bar_Curl",
    "name": "EZ 杠弯举",
    "nameEn": "EZ-Bar Curl",
    "primaryMuscle": "biceps",
    "secondaryMuscles": [],
    "equipmentId": null,
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "双手握 EZ 杠内侧弯曲处，大臂夹紧体侧",
      "屈肘弯举至胸前，短暂停顿",
      "缓慢下放至手臂伸直"
    ],
    "tips": [
      "手腕保持中立更护腕",
      "下放过程不要放松"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 8
  },
  {
    "id": "Dumbbell_Bicep_Curl",
    "name": "哑铃弯举",
    "nameEn": "Dumbbell Bicep Curl",
    "primaryMuscle": "biceps",
    "secondaryMuscles": [
      "forearms"
    ],
    "equipmentId": "eq_dumbbell",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "站姿双手持哑铃，掌心朝前，大臂贴紧体侧",
      "屈肘弯举至肩前，顶峰收缩",
      "控制下放还原"
    ],
    "tips": [
      "不要摆动身体借力",
      "可以交替进行"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 15
  },
  {
    "id": "Hammer_Curls",
    "name": "锤式弯举",
    "nameEn": "Hammer Curls",
    "primaryMuscle": "biceps",
    "secondaryMuscles": [],
    "equipmentId": "eq_dumbbell",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "双手对握哑铃，掌心相对，大臂贴近体侧",
      "屈肘将哑铃举至肩前",
      "控制下放至手臂伸直"
    ],
    "tips": [
      "保持手腕中立",
      "兼顾肱肌与肱桡肌"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 2
  },
  {
    "id": "Incline_Dumbbell_Curl",
    "name": "上斜哑铃弯举",
    "nameEn": "Incline Dumbbell Curl",
    "primaryMuscle": "biceps",
    "secondaryMuscles": [],
    "equipmentId": "eq_dumbbell",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "上斜凳调至 45 度，仰卧双臂自然下垂持哑铃",
      "屈肘弯举至肩前，感受二头拉伸",
      "缓慢下放至充分伸展"
    ],
    "tips": [
      "大臂保持垂直不要前移",
      "重量适中避免肩前顶"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 9
  },
  {
    "id": "Preacher_Curl",
    "name": "牧师凳弯举",
    "nameEn": "Preacher Curl",
    "primaryMuscle": "biceps",
    "secondaryMuscles": [],
    "equipmentId": "eq_squat_rack",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "大臂贴紧牧师凳斜垫，双手持杠或哑铃",
      "屈肘弯举至前臂接近垂直",
      "控制下放至手臂接近伸直"
    ],
    "tips": [
      "下放不要锁死肘关节",
      "全程保持二头张力"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 16
  },
  {
    "id": "Concentration_Curls",
    "name": "集中弯举",
    "nameEn": "Concentration Curls",
    "primaryMuscle": "biceps",
    "secondaryMuscles": [
      "forearms"
    ],
    "equipmentId": "eq_dumbbell",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "坐姿双脚分开，一手持哑铃，肘部抵住大腿内侧",
      "屈肘将哑铃弯举至胸前",
      "顶峰收缩后缓慢下放"
    ],
    "tips": [
      "专注二头收缩",
      "避免身体倾斜借力"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 3
  },
  {
    "id": "Cable_Hammer_Curls_-_Rope_Attachment",
    "name": "绳索锤式弯举",
    "nameEn": "Cable Hammer Curls - Rope Attachment",
    "primaryMuscle": "biceps",
    "secondaryMuscles": [],
    "equipmentId": "eq_cable",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "绳索调至低位接绳把，双手对握",
      "大臂固定，屈肘将绳把举至肩前",
      "控制下放至手臂伸直"
    ],
    "tips": [
      "保持绳索张力",
      "不要耸肩"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 10
  },
  {
    "id": "Standing_Biceps_Cable_Curl",
    "name": "站姿绳索弯举",
    "nameEn": "Standing Biceps Cable Curl",
    "primaryMuscle": "biceps",
    "secondaryMuscles": [],
    "equipmentId": "eq_cable",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "绳索调至低位接直杆，双手与肩同宽握杆",
      "屈肘弯举至肩前，顶峰停顿",
      "缓慢下放还原"
    ],
    "tips": [
      "大臂贴紧体侧",
      "靠二头发力而非摆动"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 17
  },
  {
    "id": "Reverse_Barbell_Curl",
    "name": "反握杠铃弯举",
    "nameEn": "Reverse Barbell Curl",
    "primaryMuscle": "biceps",
    "secondaryMuscles": [
      "forearms"
    ],
    "equipmentId": "eq_squat_rack",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "双手反握杠铃，握距与肩同宽，大臂贴身",
      "屈肘弯举至前臂接近垂直",
      "控制下放至手臂伸直"
    ],
    "tips": [
      "手腕保持稳定",
      "侧重前臂与肱桡肌"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 4
  },
  {
    "id": "Close-Grip_Barbell_Bench_Press",
    "name": "窄距杠铃卧推",
    "nameEn": "Close-Grip Barbell Bench Press",
    "primaryMuscle": "triceps",
    "secondaryMuscles": [
      "chest",
      "shoulders"
    ],
    "equipmentId": "eq_squat_rack",
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "平躺握杠，握距略窄于肩，肩胛收紧",
      "屈肘下放杠铃至胸部下沿，肘部贴近身体",
      "三头发力推起至手臂伸直"
    ],
    "tips": [
      "肘部不要外展过大",
      "下放控制不弹胸"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 11
  },
  {
    "id": "Triceps_Pushdown",
    "name": "绳索下压",
    "nameEn": "Triceps Pushdown",
    "primaryMuscle": "triceps",
    "secondaryMuscles": [],
    "equipmentId": "eq_cable",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "高位绳索接直杆，双手握杆，大臂夹紧体侧",
      "伸肘将横杆下压至手臂伸直",
      "控制回放至前臂接近平行地面"
    ],
    "tips": [
      "大臂固定不要前后移动",
      "顶端可稍作停顿"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 18
  },
  {
    "id": "Triceps_Pushdown_-_Rope_Attachment",
    "name": "绳索下压（绳把）",
    "nameEn": "Triceps Pushdown - Rope Attachment",
    "primaryMuscle": "triceps",
    "secondaryMuscles": [],
    "equipmentId": "eq_cable",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "高位绳索接绳把，双手对握，大臂贴紧体侧",
      "伸肘下压，底端将绳把向两侧分开",
      "控制回放至前臂略高于平行"
    ],
    "tips": [
      "保持沉肩",
      "底端挤压三头"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 5
  },
  {
    "id": "EZ-Bar_Skullcrusher",
    "name": "EZ 杠仰卧臂屈伸",
    "nameEn": "EZ-Bar Skullcrusher",
    "primaryMuscle": "triceps",
    "secondaryMuscles": [
      "forearms"
    ],
    "equipmentId": "eq_bench",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "仰卧凳上，双手握 EZ 杠举于胸部上方",
      "固定大臂，屈肘将杠铃下放至额头上方",
      "三头发力伸肘还原"
    ],
    "tips": [
      "大臂不要前后晃动",
      "下放路径略向头顶后方"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 12
  },
  {
    "id": "Cable_Rope_Overhead_Triceps_Extension",
    "name": "绳索过顶臂屈伸",
    "nameEn": "Cable Rope Overhead Triceps Extension",
    "primaryMuscle": "triceps",
    "secondaryMuscles": [],
    "equipmentId": "eq_cable",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "背对低位绳索，双手握绳把举过头顶，大臂贴近耳朵",
      "固定大臂，屈肘下放至头后拉伸三头",
      "伸肘向上还原"
    ],
    "tips": [
      "核心收紧不要塌腰",
      "大臂尽量保持垂直"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 19
  },
  {
    "id": "Seated_Triceps_Press",
    "name": "坐姿哑铃颈后臂屈伸",
    "nameEn": "Seated Triceps Press",
    "primaryMuscle": "triceps",
    "secondaryMuscles": [],
    "equipmentId": "eq_dumbbell",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "坐姿双手托住一只哑铃举过头顶，大臂贴近耳朵",
      "屈肘下放哑铃至颈后",
      "伸肘推起还原"
    ],
    "tips": [
      "大臂固定不要外展",
      "手腕保持稳定"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 6
  },
  {
    "id": "Tricep_Dumbbell_Kickback",
    "name": "哑铃俯身臂屈伸",
    "nameEn": "Tricep Dumbbell Kickback",
    "primaryMuscle": "triceps",
    "secondaryMuscles": [],
    "equipmentId": "eq_dumbbell",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "屈髋俯身，大臂抬至与躯干平行，手持哑铃",
      "固定大臂，伸肘将哑铃向后上方伸直",
      "顶峰收缩后屈肘还原"
    ],
    "tips": [
      "大臂全程保持不动",
      "重量轻一些避免借力"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 13
  },
  {
    "id": "Dips_-_Triceps_Version",
    "name": "双杠臂屈伸（三头）",
    "nameEn": "Dips - Triceps Version",
    "primaryMuscle": "triceps",
    "secondaryMuscles": [
      "chest",
      "shoulders"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "双手撑杠，身体保持直立，双腿微屈",
      "屈肘下放至大臂与地面平行",
      "三头发力撑起至手臂伸直"
    ],
    "tips": [
      "身体尽量直立减少胸部参与",
      "下放不要过深"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 0
  },
  {
    "id": "Bench_Dips",
    "name": "凳上反屈伸",
    "nameEn": "Bench Dips",
    "primaryMuscle": "triceps",
    "secondaryMuscles": [
      "chest",
      "shoulders"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "背对训练凳，双手撑于凳沿，双腿向前伸直",
      "屈肘下放身体至大臂与地面平行",
      "伸肘撑起还原"
    ],
    "tips": [
      "背部贴近凳沿",
      "肩膀不适时减少幅度"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 7
  },
  {
    "id": "Machine_Triceps_Extension",
    "name": "器械臂屈伸",
    "nameEn": "Machine Triceps Extension",
    "primaryMuscle": "triceps",
    "secondaryMuscles": [],
    "equipmentId": null,
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "调整座椅使肘部与器械转轴对齐，大臂贴垫",
      "伸肘下压至手臂伸直",
      "控制回放至肘部约 90 度"
    ],
    "tips": [
      "大臂不要离开靠垫",
      "全程匀速控制"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 14
  },
  {
    "id": "Palms-Up_Barbell_Wrist_Curl_Over_A_Bench",
    "name": "正握杠铃腕弯举",
    "nameEn": "Palms-Up Barbell Wrist Curl Over A Bench",
    "primaryMuscle": "forearms",
    "secondaryMuscles": [],
    "equipmentId": "eq_squat_rack",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "前臂平放凳面，掌心向上握杠，手腕悬空",
      "屈腕将杠铃向上卷起至最高点",
      "缓慢下放至手腕充分伸展"
    ],
    "tips": [
      "前臂贴实凳面不要抬起",
      "重量不必大，专注腕部"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 1
  },
  {
    "id": "Palms-Down_Wrist_Curl_Over_A_Bench",
    "name": "反握杠铃腕弯举",
    "nameEn": "Palms-Down Wrist Curl Over A Bench",
    "primaryMuscle": "forearms",
    "secondaryMuscles": [],
    "equipmentId": "eq_squat_rack",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "前臂平放凳面，掌心向下握杠，手腕悬空",
      "手腕向上背伸抬起杠铃",
      "控制下放还原"
    ],
    "tips": [
      "动作幅度小而有控制",
      "避免大臂代偿"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 8
  },
  {
    "id": "Seated_Dumbbell_Palms-Up_Wrist_Curl",
    "name": "坐姿哑铃腕弯举",
    "nameEn": "Seated Dumbbell Palms-Up Wrist Curl",
    "primaryMuscle": "forearms",
    "secondaryMuscles": [],
    "equipmentId": "eq_dumbbell",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "坐姿前臂置大腿或凳面，掌心向上持哑铃",
      "屈腕向上卷起至顶峰",
      "缓慢下放至手腕伸展"
    ],
    "tips": [
      "左右手可交替练习",
      "保持前臂固定"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 15
  },
  {
    "id": "Seated_Dumbbell_Palms-Down_Wrist_Curl",
    "name": "坐姿哑铃反向腕弯举",
    "nameEn": "Seated Dumbbell Palms-Down Wrist Curl",
    "primaryMuscle": "forearms",
    "secondaryMuscles": [],
    "equipmentId": "eq_dumbbell",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "坐姿前臂支撑，掌心向下持哑铃",
      "手腕向上背伸抬起哑铃",
      "控制下放还原"
    ],
    "tips": [
      "动作缓慢，避免甩动",
      "可减轻重量"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 2
  },
  {
    "id": "Cable_Wrist_Curl",
    "name": "绳索腕弯举",
    "nameEn": "Cable Wrist Curl",
    "primaryMuscle": "forearms",
    "secondaryMuscles": [],
    "equipmentId": "eq_cable",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "低位绳索接直杆，前臂置于大腿或凳面，掌心向上",
      "屈腕将横杆卷起至最高点",
      "缓慢下放至伸展"
    ],
    "tips": [
      "保持绳索张力",
      "前臂不要离开支撑"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 9
  },
  {
    "id": "Farmers_Walk",
    "name": "农夫行走",
    "nameEn": "Farmer's Walk",
    "primaryMuscle": "forearms",
    "secondaryMuscles": [
      "abs",
      "glutes",
      "hamstrings",
      "back",
      "quads"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 2,
    "instructions": [
      "双手各持一只重哑铃或壶铃站立，核心收紧",
      "保持躯干直立，稳步向前行走",
      "规定距离后控制放下"
    ],
    "tips": [
      "肩胛下沉不要耸肩",
      "步幅稳定呼吸节奏"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 16
  },
  {
    "id": "Wrist_Roller",
    "name": "卷腕器",
    "nameEn": "Wrist Roller",
    "primaryMuscle": "forearms",
    "secondaryMuscles": [
      "shoulders"
    ],
    "equipmentId": null,
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "双手握卷腕器横杆，手臂前平举",
      "交替卷动绳索将重物向上提起",
      "控制放绳至底部"
    ],
    "tips": [
      "前臂发力不要靠身体摆动",
      "选择适中重量"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 3
  },
  {
    "id": "Plate_Pinch",
    "name": "杠铃片捏握",
    "nameEn": "Plate Pinch",
    "primaryMuscle": "forearms",
    "secondaryMuscles": [],
    "equipmentId": null,
    "mechanic": "isolation",
    "difficulty": 2,
    "instructions": [
      "拇指与其余四指相对，捏住杠铃片边缘",
      "保持捏紧悬垂或提起一定高度",
      "缓慢放下"
    ],
    "tips": [
      "保持手指持续发力",
      "可从轻片开始"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 10
  },
  {
    "id": "Finger_Curls",
    "name": "杠铃指弯举",
    "nameEn": "Finger Curls",
    "primaryMuscle": "forearms",
    "secondaryMuscles": [],
    "equipmentId": "eq_squat_rack",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "前臂置于凳面，掌心向上握杠铃",
      "手指勾住杠铃，屈指将杠铃卷起",
      "缓慢下放还原"
    ],
    "tips": [
      "控制幅度不要过大",
      "专注前臂屈肌"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 17
  },
  {
    "id": "Wrist_Rotations_with_Straight_Bar",
    "name": "直杠腕旋转",
    "nameEn": "Wrist Rotations with Straight Bar",
    "primaryMuscle": "forearms",
    "secondaryMuscles": [],
    "equipmentId": "eq_squat_rack",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "前臂置于凳面，手持直杠，手腕悬空",
      "缓慢旋转手腕，让杠铃在小臂上方翻转",
      "控制旋转节奏"
    ],
    "tips": [
      "使用轻重量避免腕部拉伤",
      "动作平稳不甩动"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 4
  },
  {
    "id": "Crunches",
    "name": "卷腹",
    "nameEn": "Crunches",
    "primaryMuscle": "abs",
    "secondaryMuscles": [],
    "equipmentId": null,
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "仰卧屈膝，双脚踩地，双手轻放耳侧或胸前",
      "腹部发力卷起上背离开地面，下巴微收",
      "缓慢下放至肩胛接近地面"
    ],
    "tips": [
      "不要用手抱头拉扯颈部",
      "卷起时呼气"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 11
  },
  {
    "id": "Sit-Up",
    "name": "仰卧起坐",
    "nameEn": "Sit-Up",
    "primaryMuscle": "abs",
    "secondaryMuscles": [],
    "equipmentId": null,
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "仰卧屈膝，双脚固定或踩地，双手置于胸前",
      "腹部发力起身至躯干接近垂直",
      "控制下放至背部接近地面"
    ],
    "tips": [
      "起落不要用惯性猛甩",
      "下背不适时改用卷腹"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 18
  },
  {
    "id": "Plank",
    "name": "平板支撑",
    "nameEn": "Plank",
    "primaryMuscle": "abs",
    "secondaryMuscles": [],
    "equipmentId": null,
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "前臂撑地，肘位于肩正下方，双脚并拢或略分",
      "收紧核心与臀部，身体成一条直线",
      "保持均匀呼吸"
    ],
    "tips": [
      "不要塌腰或抬高臀部",
      "肩部不要耸起"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 5
  },
  {
    "id": "Hanging_Leg_Raise",
    "name": "悬垂举腿",
    "nameEn": "Hanging Leg Raise",
    "primaryMuscle": "abs",
    "secondaryMuscles": [],
    "equipmentId": null,
    "mechanic": "isolation",
    "difficulty": 3,
    "instructions": [
      "双手正握单杠悬垂，肩胛收紧",
      "屈髋将双腿抬起至与地面平行或更高",
      "控制下放还原"
    ],
    "tips": [
      "避免身体摆动借力",
      "可先练屈膝举腿"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 12
  },
  {
    "id": "Cable_Crunch",
    "name": "绳索跪姿卷腹",
    "nameEn": "Cable Crunch",
    "primaryMuscle": "abs",
    "secondaryMuscles": [],
    "equipmentId": "eq_cable",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "面对高位绳索跪地，双手握绳把置于头部两侧",
      "腹部发力向下卷曲躯干，使肘靠近大腿",
      "缓慢还原至躯干伸展"
    ],
    "tips": [
      "用腹肌卷曲而非手臂下拉",
      "髋部位置保持稳定"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 19
  },
  {
    "id": "Russian_Twist",
    "name": "俄罗斯转体",
    "nameEn": "Russian Twist",
    "primaryMuscle": "abs",
    "secondaryMuscles": [
      "back"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 2,
    "instructions": [
      "坐姿屈膝，身体后倾约 45 度，双手持重物",
      "转动躯干将重物移向一侧，再转向另一侧",
      "保持核心收紧"
    ],
    "tips": [
      "转动来自躯干而非手臂",
      "双脚可离地增加难度"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 6
  },
  {
    "id": "Air_Bike",
    "name": "空中自行车",
    "nameEn": "Air Bike",
    "primaryMuscle": "abs",
    "secondaryMuscles": [],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "仰卧双手置于耳侧，双腿抬起屈髋屈膝",
      "对侧肘与膝相向靠拢，交替进行",
      "保持节奏缓慢"
    ],
    "tips": [
      "不要拉扯颈部",
      "腰部贴近地面"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 13
  },
  {
    "id": "Ab_Roller",
    "name": "健腹轮",
    "nameEn": "Ab Roller",
    "primaryMuscle": "abs",
    "secondaryMuscles": [
      "shoulders"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 2,
    "instructions": [
      "跪姿双手握健腹轮置于身前",
      "核心收紧，控制向前推出至身体接近地面",
      "腹部发力将健腹轮拉回"
    ],
    "tips": [
      "不要塌腰",
      "初学者控制推出幅度"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 0
  },
  {
    "id": "Decline_Crunch",
    "name": "下斜卷腹",
    "nameEn": "Decline Crunch",
    "primaryMuscle": "abs",
    "secondaryMuscles": [],
    "equipmentId": null,
    "mechanic": "isolation",
    "difficulty": 2,
    "instructions": [
      "仰卧于下斜凳，双脚固定，双手置于胸前",
      "腹部发力卷起上背，缩短肋与骨盆距离",
      "控制下放还原"
    ],
    "tips": [
      "幅度适中，不必坐起",
      "下放时不要完全放松"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 7
  },
  {
    "id": "Reverse_Crunch",
    "name": "反向卷腹",
    "nameEn": "Reverse Crunch",
    "primaryMuscle": "abs",
    "secondaryMuscles": [],
    "equipmentId": null,
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "仰卧，双手置于体侧，双腿屈膝抬起",
      "腹部发力将膝盖卷向胸部，臀部微离地面",
      "缓慢下放还原"
    ],
    "tips": [
      "用腹部带动而非甩腿",
      "下放保持控制"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 14
  },
  {
    "id": "Barbell_Hip_Thrust",
    "name": "杠铃臀推",
    "nameEn": "Barbell Hip Thrust",
    "primaryMuscle": "glutes",
    "secondaryMuscles": [
      "calves",
      "hamstrings"
    ],
    "equipmentId": "eq_bench",
    "mechanic": "compound",
    "difficulty": 2,
    "instructions": [
      "上背抵住凳沿，杠铃置于髋部，双脚踩实",
      "臀部发力伸髋顶起至躯干与大腿成直线",
      "顶峰夹臀停顿后缓慢下放"
    ],
    "tips": [
      "下巴微收，不要过度反弓腰",
      "膝盖与脚尖方向一致"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 1
  },
  {
    "id": "Barbell_Glute_Bridge",
    "name": "杠铃臀桥",
    "nameEn": "Barbell Glute Bridge",
    "primaryMuscle": "glutes",
    "secondaryMuscles": [
      "calves",
      "hamstrings"
    ],
    "equipmentId": "eq_squat_rack",
    "mechanic": "compound",
    "difficulty": 2,
    "instructions": [
      "仰卧屈膝，杠铃置于髋部，双脚与髋同宽踩地",
      "臀部发力将髋部向上顶起至躯干与大腿成直线",
      "控制下放至髋部接近地面"
    ],
    "tips": [
      "脚跟发力",
      "顶端夹臀不要用腰顶"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 8
  },
  {
    "id": "Pull_Through",
    "name": "绳索胯下拉",
    "nameEn": "Pull Through",
    "primaryMuscle": "glutes",
    "secondaryMuscles": [
      "hamstrings",
      "back"
    ],
    "equipmentId": "eq_cable",
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "背对低位绳索，双脚宽站，双手从胯下握住绳把",
      "臀部后推完成屈髋，再伸髋夹臀站直",
      "控制还原"
    ],
    "tips": [
      "保持背部挺直",
      "手臂只负责握绳"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 15
  },
  {
    "id": "Single_Leg_Glute_Bridge",
    "name": "单腿臀桥",
    "nameEn": "Single Leg Glute Bridge",
    "primaryMuscle": "glutes",
    "secondaryMuscles": [
      "hamstrings"
    ],
    "equipmentId": null,
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "仰卧屈膝，一条腿伸直抬起，另一脚踩地",
      "支撑腿臀部发力顶起髋部至身体成直线",
      "缓慢下放还原后换边"
    ],
    "tips": [
      "骨盆保持水平不要歪斜",
      "支撑脚脚跟发力"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 2
  },
  {
    "id": "Glute_Kickback",
    "name": "跪姿后踢腿",
    "nameEn": "Glute Kickback",
    "primaryMuscle": "glutes",
    "secondaryMuscles": [
      "hamstrings"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "四点跪姿，双手与肩同宽撑地，核心收紧",
      "一条腿屈膝向后上方抬起，感受臀部收缩",
      "控制下放后换边"
    ],
    "tips": [
      "不要塌腰",
      "抬腿幅度以臀部发力为准"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 9
  },
  {
    "id": "One-Legged_Cable_Kickback",
    "name": "单腿绳索后踢",
    "nameEn": "One-Legged Cable Kickback",
    "primaryMuscle": "glutes",
    "secondaryMuscles": [
      "hamstrings"
    ],
    "equipmentId": "eq_cable",
    "mechanic": "isolation",
    "difficulty": 2,
    "instructions": [
      "面向绳索站立，脚踝套好绑带，双手扶稳",
      "保持骨盆稳定，将腿向后上方蹬出",
      "臀部收缩后控制还原"
    ],
    "tips": [
      "躯干不要大幅前倾",
      "支撑腿微屈稳住"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 16
  },
  {
    "id": "Step-up_with_Knee_Raise",
    "name": "提膝台阶登阶",
    "nameEn": "Step-up with Knee Raise",
    "primaryMuscle": "glutes",
    "secondaryMuscles": [
      "hamstrings",
      "quads"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "面对台阶或箱子站立，一脚踩上台面",
      "前腿发力站上台阶并将另一侧膝盖提起",
      "控制下踏还原，交替进行"
    ],
    "tips": [
      "前脚全脚掌踩实",
      "避免后腿蹬地借力"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 3
  },
  {
    "id": "Kneeling_Squat",
    "name": "跪姿深蹲",
    "nameEn": "Kneeling Squat",
    "primaryMuscle": "glutes",
    "secondaryMuscles": [
      "abs",
      "hamstrings",
      "back"
    ],
    "equipmentId": "eq_squat_rack",
    "mechanic": "compound",
    "difficulty": 2,
    "instructions": [
      "跪于杠铃架下，杠铃置于上背，双膝跪地",
      "臀部向后坐，屈髋至大腿与小腿贴近",
      "臀部发力伸髋站起还原"
    ],
    "tips": [
      "膝盖下垫软垫",
      "保持躯干挺直"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 10
  },
  {
    "id": "Hip_Extension_with_Bands",
    "name": "弹力带髋伸展",
    "nameEn": "Hip Extension with Bands",
    "primaryMuscle": "glutes",
    "secondaryMuscles": [
      "hamstrings"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "弹力带套于脚踝或膝上，身体微前倾扶稳",
      "一条腿向后伸直伸展髋部",
      "臀部收缩后控制还原"
    ],
    "tips": [
      "腰部不要代偿后仰",
      "动作缓慢"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 17
  },
  {
    "id": "Physioball_Hip_Bridge",
    "name": "瑞士球臀桥",
    "nameEn": "Physioball Hip Bridge",
    "primaryMuscle": "glutes",
    "secondaryMuscles": [
      "hamstrings"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "仰卧，双脚或脚跟置于瑞士球上，屈膝",
      "臀部发力顶起髋部至身体成直线",
      "缓慢下放保持稳定"
    ],
    "tips": [
      "核心收紧避免球滚动",
      "顶端夹臀停顿"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 4
  },
  {
    "id": "Barbell_Squat",
    "name": "杠铃深蹲",
    "nameEn": "Barbell Squat",
    "primaryMuscle": "quads",
    "secondaryMuscles": [
      "calves",
      "glutes",
      "hamstrings",
      "back"
    ],
    "equipmentId": "eq_squat_rack",
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "杠铃置于上背，双脚与肩同宽，脚尖微外展",
      "髋膝同时屈曲下蹲至大腿平行或略低",
      "脚跟发力蹬地站起，膝盖与脚尖同向"
    ],
    "tips": [
      "核心全程收紧",
      "下蹲时保持背部中立"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 11
  },
  {
    "id": "Front_Squat_Clean_Grip",
    "name": "前蹲",
    "nameEn": "Front Squat (Clean Grip)",
    "primaryMuscle": "quads",
    "secondaryMuscles": [
      "abs",
      "glutes",
      "hamstrings"
    ],
    "equipmentId": "eq_squat_rack",
    "mechanic": "compound",
    "difficulty": 2,
    "instructions": [
      "杠铃置于锁骨前侧，双肘抬高，站距与肩同宽",
      "保持躯干直立下蹲至大腿平行",
      "脚掌发力站起"
    ],
    "tips": [
      "肘部始终抬高",
      "核心收紧防止前倾"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 18
  },
  {
    "id": "Goblet_Squat",
    "name": "高脚杯深蹲",
    "nameEn": "Goblet Squat",
    "primaryMuscle": "quads",
    "secondaryMuscles": [
      "calves",
      "glutes",
      "hamstrings",
      "shoulders"
    ],
    "equipmentId": "eq_dumbbell",
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "双手托住一只哑铃或壶铃于胸前，双脚略宽于肩",
      "保持挺胸下蹲至大腿平行",
      "脚跟发力站起还原"
    ],
    "tips": [
      "膝盖不要内扣",
      "适合学习深蹲模式"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 5
  },
  {
    "id": "Leg_Press",
    "name": "倒蹬腿举",
    "nameEn": "Leg Press",
    "primaryMuscle": "quads",
    "secondaryMuscles": [
      "calves",
      "glutes",
      "hamstrings"
    ],
    "equipmentId": "eq_leg_press",
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "坐入腿举机，双脚与肩同宽踩板，背部贴紧靠垫",
      "解锁后屈膝下放至膝约 90 度",
      "脚跟发力蹬起，不要锁死膝关节"
    ],
    "tips": [
      "下背始终贴垫",
      "下放深度以骨盆不卷起为准"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 12
  },
  {
    "id": "Leg_Extensions",
    "name": "坐姿腿屈伸",
    "nameEn": "Leg Extensions",
    "primaryMuscle": "quads",
    "secondaryMuscles": [],
    "equipmentId": "eq_leg_ext",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "坐稳调整器械，脚踝置于滚垫后",
      "伸膝抬起至接近伸直，顶峰停顿",
      "控制下放至膝约 90 度"
    ],
    "tips": [
      "不要甩动借力",
      "顶端停顿挤压股四头肌"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 19
  },
  {
    "id": "Smith_Machine_Squat",
    "name": "史密斯深蹲",
    "nameEn": "Smith Machine Squat",
    "primaryMuscle": "quads",
    "secondaryMuscles": [
      "calves",
      "glutes",
      "hamstrings",
      "back"
    ],
    "equipmentId": "eq_smith",
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "杠铃置于上背，双脚略前于杠铃垂直面",
      "屈膝下蹲至大腿平行",
      "脚跟发力蹬地站起"
    ],
    "tips": [
      "膝盖与脚尖方向一致",
      "不要完全锁死膝盖"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 6
  },
  {
    "id": "Hack_Squat",
    "name": "哈克深蹲",
    "nameEn": "Hack Squat",
    "primaryMuscle": "quads",
    "secondaryMuscles": [
      "calves",
      "glutes",
      "hamstrings"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "背部贴紧哈克机靠垫，肩抵肩垫，双脚踩板",
      "屈膝下放至大腿接近平行",
      "蹬板站起还原"
    ],
    "tips": [
      "下背不要离开靠垫",
      "控制下放速度"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 13
  },
  {
    "id": "Dumbbell_Lunges",
    "name": "哑铃弓步蹲",
    "nameEn": "Dumbbell Lunges",
    "primaryMuscle": "quads",
    "secondaryMuscles": [
      "calves",
      "glutes",
      "hamstrings"
    ],
    "equipmentId": "eq_dumbbell",
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "双手持哑铃垂于体侧，一腿向前迈出",
      "屈膝下蹲至前后腿膝约 90 度，后膝接近地面",
      "前脚发力蹬回起始位，交替进行"
    ],
    "tips": [
      "前膝不要过度超过脚尖",
      "躯干保持直立"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 0
  },
  {
    "id": "Split_Squat_with_Dumbbells",
    "name": "哑铃分腿蹲",
    "nameEn": "Split Squat with Dumbbells",
    "primaryMuscle": "quads",
    "secondaryMuscles": [
      "glutes",
      "hamstrings"
    ],
    "equipmentId": "eq_dumbbell",
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "双手持哑铃，双脚前后分开站立",
      "垂直下蹲至后膝接近地面",
      "前脚发力站起还原，完成后换边"
    ],
    "tips": [
      "重心放在前脚",
      "躯干保持稳定"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 7
  },
  {
    "id": "Bodyweight_Squat",
    "name": "自重深蹲",
    "nameEn": "Bodyweight Squat",
    "primaryMuscle": "quads",
    "secondaryMuscles": [
      "glutes",
      "hamstrings"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "双脚与肩同宽，双手前平举或置于胸前",
      "屈髋屈膝下蹲至大腿平行",
      "脚跟发力站起还原"
    ],
    "tips": [
      "膝盖与脚尖同向",
      "全程挺胸收腹"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 14
  },
  {
    "id": "Romanian_Deadlift",
    "name": "罗马尼亚硬拉",
    "nameEn": "Romanian Deadlift",
    "primaryMuscle": "hamstrings",
    "secondaryMuscles": [
      "calves",
      "glutes",
      "back"
    ],
    "equipmentId": "eq_squat_rack",
    "mechanic": "compound",
    "difficulty": 2,
    "instructions": [
      "双手正握杠铃置于大腿前，微屈膝，髋部后推",
      "保持背部中立，杠铃贴腿下放至腘绳肌充分拉伸",
      "臀部发力伸髋站直，顶峰夹臀"
    ],
    "tips": [
      "膝盖角度基本固定",
      "杠铃全程贴近身体"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 1
  },
  {
    "id": "Stiff-Legged_Barbell_Deadlift",
    "name": "直腿杠铃硬拉",
    "nameEn": "Stiff-Legged Barbell Deadlift",
    "primaryMuscle": "hamstrings",
    "secondaryMuscles": [
      "glutes",
      "back"
    ],
    "equipmentId": "eq_squat_rack",
    "mechanic": "compound",
    "difficulty": 2,
    "instructions": [
      "站姿握杠，双腿接近伸直，挺胸收腹",
      "屈髋俯身，将杠铃沿腿部下放至拉伸",
      "伸髋发力拉起还原"
    ],
    "tips": [
      "背部保持中立",
      "下放幅度以柔韧度为限"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 8
  },
  {
    "id": "Stiff-Legged_Dumbbell_Deadlift",
    "name": "直腿哑铃硬拉",
    "nameEn": "Stiff-Legged Dumbbell Deadlift",
    "primaryMuscle": "hamstrings",
    "secondaryMuscles": [
      "glutes",
      "back"
    ],
    "equipmentId": "eq_dumbbell",
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "双手持哑铃于大腿前，双腿微屈接近伸直",
      "屈髋将哑铃沿小腿下放",
      "伸髋站直还原"
    ],
    "tips": [
      "哑铃贴近腿部",
      "不要圆背"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 15
  },
  {
    "id": "Lying_Leg_Curls",
    "name": "俯卧腿弯举",
    "nameEn": "Lying Leg Curls",
    "primaryMuscle": "hamstrings",
    "secondaryMuscles": [],
    "equipmentId": "eq_leg_curl",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "俯卧于腿弯举机，脚踝置于滚垫下",
      "屈膝将滚垫拉向臀部，顶峰收缩",
      "缓慢下放至接近伸直"
    ],
    "tips": [
      "髋部贴实凳面",
      "回放保持控制"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 2
  },
  {
    "id": "Seated_Leg_Curl",
    "name": "坐姿腿弯举",
    "nameEn": "Seated Leg Curl",
    "primaryMuscle": "hamstrings",
    "secondaryMuscles": [],
    "equipmentId": "eq_leg_curl",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "坐入器械，大腿固定，脚踝置于滚垫上",
      "屈膝将滚垫向下拉至最大幅度",
      "控制回放还原"
    ],
    "tips": [
      "背部贴紧靠垫",
      "避免用摆动发力"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 9
  },
  {
    "id": "Standing_Leg_Curl",
    "name": "站姿腿弯举",
    "nameEn": "Standing Leg Curl",
    "primaryMuscle": "hamstrings",
    "secondaryMuscles": [],
    "equipmentId": "eq_leg_curl",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "面对器械站立，扶稳把手，脚踝置于滚垫后",
      "单腿屈膝将滚垫拉向臀部",
      "顶峰停顿后控制下放"
    ],
    "tips": [
      "大腿保持垂直",
      "身体不要前倾借力"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 16
  },
  {
    "id": "Good_Morning",
    "name": "早安式体前屈",
    "nameEn": "Good Morning",
    "primaryMuscle": "hamstrings",
    "secondaryMuscles": [
      "abs",
      "glutes",
      "back"
    ],
    "equipmentId": "eq_squat_rack",
    "mechanic": "compound",
    "difficulty": 2,
    "instructions": [
      "杠铃置于上背，双脚与肩同宽，膝盖微屈",
      "屈髋将躯干前倾至接近平行地面",
      "臀部与腘绳肌发力伸髋站直"
    ],
    "tips": [
      "背部保持挺直",
      "重量适中不要弓背"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 3
  },
  {
    "id": "Glute_Ham_Raise",
    "name": "臀腿训练器",
    "nameEn": "Glute Ham Raise",
    "primaryMuscle": "hamstrings",
    "secondaryMuscles": [
      "calves",
      "glutes"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 2,
    "instructions": [
      "俯身于臀腿器械，脚踝固定于滚垫",
      "屈膝或伸髋将身体抬起",
      "控制下放还原"
    ],
    "tips": [
      "下放过程缓慢拉伸腘绳肌",
      "保持核心稳定"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 10
  },
  {
    "id": "Floor_Glute-Ham_Raise",
    "name": "地面臀腿挺身",
    "nameEn": "Floor Glute-Ham Raise",
    "primaryMuscle": "hamstrings",
    "secondaryMuscles": [
      "calves",
      "glutes"
    ],
    "equipmentId": null,
    "mechanic": "isolation",
    "difficulty": 2,
    "instructions": [
      "跪姿地面，双脚固定，躯干挺直",
      "保持髋部伸展，缓慢向前倾倒至可控范围",
      "腘绳肌发力拉起躯干还原"
    ],
    "tips": [
      "不要塌腰",
      "初学者控制前倾幅度"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 17
  },
  {
    "id": "Ball_Leg_Curl",
    "name": "瑞士球腿弯举",
    "nameEn": "Ball Leg Curl",
    "primaryMuscle": "hamstrings",
    "secondaryMuscles": [
      "calves",
      "glutes"
    ],
    "equipmentId": null,
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "仰卧，脚跟置于瑞士球上，双腿伸直",
      "臀部抬起，屈膝将球拉向臀部",
      "控制伸膝还原"
    ],
    "tips": [
      "髋部保持抬高",
      "动作缓慢保持平衡"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 4
  },
  {
    "id": "Standing_Calf_Raises",
    "name": "站姿提踵",
    "nameEn": "Standing Calf Raises",
    "primaryMuscle": "calves",
    "secondaryMuscles": [],
    "equipmentId": null,
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "前脚掌站于台阶，脚跟悬空，双手扶稳",
      "下放脚跟充分拉伸小腿",
      "提踵至最高点，顶峰停顿"
    ],
    "tips": [
      "不要弹跳借力",
      "全程控制速度"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 11
  },
  {
    "id": "Seated_Calf_Raise",
    "name": "坐姿提踵",
    "nameEn": "Seated Calf Raise",
    "primaryMuscle": "calves",
    "secondaryMuscles": [],
    "equipmentId": null,
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "坐于器械，膝盖置于垫下，前脚掌踩踏板",
      "下放脚跟拉伸",
      "小腿发力提踵至最高点"
    ],
    "tips": [
      "主要刺激比目鱼肌",
      "顶端停顿 1 秒"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 18
  },
  {
    "id": "Smith_Machine_Calf_Raise",
    "name": "史密斯提踵",
    "nameEn": "Smith Machine Calf Raise",
    "primaryMuscle": "calves",
    "secondaryMuscles": [],
    "equipmentId": "eq_smith",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "杠铃置于上背，前脚掌垫片，脚跟悬空",
      "控制下放脚跟至拉伸",
      "提踵至最高点还原"
    ],
    "tips": [
      "膝盖保持微屈",
      "核心收紧"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 5
  },
  {
    "id": "Calf_Press_On_The_Leg_Press_Machine",
    "name": "腿举机提踵",
    "nameEn": "Calf Press On The Leg Press Machine",
    "primaryMuscle": "calves",
    "secondaryMuscles": [],
    "equipmentId": "eq_leg_press",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "坐入腿举机，前脚掌踩板下沿，双腿接近伸直",
      "屈踝下放至小腿拉伸",
      "前脚掌发力蹬至踝关节伸直"
    ],
    "tips": [
      "不要锁死膝盖",
      "使用稳健负重"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 12
  },
  {
    "id": "Donkey_Calf_Raises",
    "name": "驴式提踵",
    "nameEn": "Donkey Calf Raises",
    "primaryMuscle": "calves",
    "secondaryMuscles": [],
    "equipmentId": null,
    "mechanic": "isolation",
    "difficulty": 2,
    "instructions": [
      "俯身于驴式提踵机，脚前掌踩踏板，髋部抵垫",
      "下放脚跟充分拉伸",
      "提踵至最高点后缓慢下放"
    ],
    "tips": [
      "背部保持平直",
      "动作幅度充分"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 19
  },
  {
    "id": "Standing_Barbell_Calf_Raise",
    "name": "杠铃站姿提踵",
    "nameEn": "Standing Barbell Calf Raise",
    "primaryMuscle": "calves",
    "secondaryMuscles": [],
    "equipmentId": "eq_squat_rack",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "杠铃置于上背，前脚掌垫片，脚跟悬空",
      "下放脚跟至拉伸",
      "提踵至最高点还原"
    ],
    "tips": [
      "双手握稳杠铃",
      "保持躯干稳定"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 6
  },
  {
    "id": "Standing_Dumbbell_Calf_Raise",
    "name": "哑铃站姿提踵",
    "nameEn": "Standing Dumbbell Calf Raise",
    "primaryMuscle": "calves",
    "secondaryMuscles": [],
    "equipmentId": "eq_dumbbell",
    "mechanic": "isolation",
    "difficulty": 2,
    "instructions": [
      "单手持哑铃，另一手扶稳，前脚掌垫片",
      "下放脚跟拉伸",
      "提踵至最高点后缓慢下放"
    ],
    "tips": [
      "可单腿练习增加难度",
      "全程控制"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 13
  },
  {
    "id": "Dumbbell_Seated_One-Leg_Calf_Raise",
    "name": "单腿坐姿哑铃提踵",
    "nameEn": "Dumbbell Seated One-Leg Calf Raise",
    "primaryMuscle": "calves",
    "secondaryMuscles": [],
    "equipmentId": "eq_dumbbell",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "坐姿，哑铃置于一侧膝盖，前脚掌踩垫片",
      "下放脚跟拉伸",
      "小腿发力提踵至最高点"
    ],
    "tips": [
      "膝盖保持负重稳定",
      "慢下慢上"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 0
  },
  {
    "id": "Barbell_Seated_Calf_Raise",
    "name": "杠铃坐姿提踵",
    "nameEn": "Barbell Seated Calf Raise",
    "primaryMuscle": "calves",
    "secondaryMuscles": [],
    "equipmentId": "eq_squat_rack",
    "mechanic": "isolation",
    "difficulty": 1,
    "instructions": [
      "坐姿，杠铃置于大腿下段，前脚掌踩垫片",
      "下放脚跟充分拉伸",
      "提踵至最高点还原"
    ],
    "tips": [
      "杠铃固定稳当",
      "顶端停顿"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 7
  },
  {
    "id": "Calf_Raise_On_A_Dumbbell",
    "name": "哑铃踏板提踵",
    "nameEn": "Calf Raise On A Dumbbell",
    "primaryMuscle": "calves",
    "secondaryMuscles": [],
    "equipmentId": "eq_dumbbell",
    "mechanic": "isolation",
    "difficulty": 2,
    "instructions": [
      "前脚掌踩于哑铃手柄或台阶，脚跟悬空扶稳",
      "下放脚跟拉伸",
      "提踵至最高点还原"
    ],
    "tips": [
      "稳定平衡避免崴脚",
      "控制节奏"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 14
  },
  {
    "id": "Running_Treadmill",
    "name": "跑步机跑步",
    "nameEn": "Running, Treadmill",
    "primaryMuscle": "cardio",
    "secondaryMuscles": [
      "calves",
      "glutes",
      "hamstrings"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "双脚站稳后启动，逐步提升至目标速度",
      "保持躯干直立，手臂自然摆动",
      "按计划时间完成后逐渐降速"
    ],
    "tips": [
      "先热身再提速",
      "注意脚跟着地到前掌过渡"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 1
  },
  {
    "id": "Walking_Treadmill",
    "name": "跑步机坡度走",
    "nameEn": "Walking, Treadmill",
    "primaryMuscle": "cardio",
    "secondaryMuscles": [
      "calves",
      "glutes",
      "hamstrings"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "设定坡度 8-15，速度 4.5-6.0",
      "挺胸收腹，自然摆臂行走",
      "维持 20-40 分钟"
    ],
    "tips": [
      "不要紧握扶手",
      "心率维持在区间二"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 8
  },
  {
    "id": "Jogging_Treadmill",
    "name": "跑步机慢跑",
    "nameEn": "Jogging, Treadmill",
    "primaryMuscle": "cardio",
    "secondaryMuscles": [
      "glutes",
      "hamstrings"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "以轻松配速慢跑，保持呼吸顺畅",
      "步幅适中，落脚点在身体下方",
      "按计划时间完成放松"
    ],
    "tips": [
      "保持轻松可对话的强度",
      "膝盖不适时改为快走"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 15
  },
  {
    "id": "Rowing_Stationary",
    "name": "划船机",
    "nameEn": "Rowing, Stationary",
    "primaryMuscle": "cardio",
    "secondaryMuscles": [
      "biceps",
      "calves",
      "glutes",
      "hamstrings",
      "back"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 2,
    "instructions": [
      "坐稳固定双脚，双手握桨，屈膝前倾",
      "腿蹬伸同时身体后倾，拉桨至胸下",
      "手臂前伸、屈膝还原"
    ],
    "tips": [
      "发力顺序：腿-髋-臂",
      "回桨顺序：臂-髋-腿"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 2
  },
  {
    "id": "Bicycling_Stationary",
    "name": "固定单车",
    "nameEn": "Bicycling, Stationary",
    "primaryMuscle": "cardio",
    "secondaryMuscles": [
      "calves",
      "glutes",
      "hamstrings"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "调整座椅高度使脚踏最低点时膝盖微屈",
      "按目标阻力与踏频骑行",
      "结束时逐步降低阻力放松"
    ],
    "tips": [
      "膝盖对准脚尖方向",
      "不要锁死膝关节"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 9
  },
  {
    "id": "Recumbent_Bike",
    "name": "卧式健身车",
    "nameEn": "Recumbent Bike",
    "primaryMuscle": "cardio",
    "secondaryMuscles": [
      "calves",
      "glutes",
      "hamstrings"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "坐入靠背座椅，双脚踩踏，调整座椅距离",
      "以稳定踏频骑行至目标时间",
      "结束后慢速放松"
    ],
    "tips": [
      "膝盖在最低点保持微屈",
      "保持均匀呼吸"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 16
  },
  {
    "id": "Elliptical_Trainer",
    "name": "椭圆机",
    "nameEn": "Elliptical Trainer",
    "primaryMuscle": "cardio",
    "secondaryMuscles": [
      "calves",
      "glutes",
      "hamstrings"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 2,
    "instructions": [
      "双脚踩踏板，双手握把手，身体直立",
      "协调手脚推动至目标强度",
      "按计划时间完成后降速放松"
    ],
    "tips": [
      "脚掌全程贴紧踏板",
      "不要只靠手臂发力"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 3
  },
  {
    "id": "Stairmaster",
    "name": "楼梯机",
    "nameEn": "Stairmaster",
    "primaryMuscle": "cardio",
    "secondaryMuscles": [
      "calves",
      "glutes",
      "hamstrings"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 2,
    "instructions": [
      "双脚踩稳台阶，双手轻扶把手，保持直立",
      "按稳定节奏逐级踩踏",
      "按计划时长完成"
    ],
    "tips": [
      "不要倚靠把手承重",
      "膝盖与脚尖同向"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 10
  },
  {
    "id": "Rope_Jumping",
    "name": "跳绳",
    "nameEn": "Rope Jumping",
    "primaryMuscle": "cardio",
    "secondaryMuscles": [
      "calves",
      "hamstrings"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 2,
    "instructions": [
      "双手握绳柄，大臂贴体侧，手腕摇绳",
      "前脚掌轻跳过绳，保持节奏",
      "分组合计达到目标时长"
    ],
    "tips": [
      "落地轻缓膝盖微屈",
      "选择合适绳长"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 17
  },
  {
    "id": "Mountain_Climbers",
    "name": "登山跑",
    "nameEn": "Mountain Climbers",
    "primaryMuscle": "cardio",
    "secondaryMuscles": [
      "chest",
      "hamstrings",
      "shoulders"
    ],
    "equipmentId": null,
    "mechanic": "compound",
    "difficulty": 1,
    "instructions": [
      "俯撑姿势，双手位于肩正下方，核心收紧",
      "交替快速将膝盖提向胸部",
      "保持均匀节奏完成目标时间"
    ],
    "tips": [
      "臀部不要抬高",
      "呼吸保持均匀"
    ],
    "source": "preset",
    "customTags": [],
    "useCount": 4
  }
];
