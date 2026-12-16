---
slug: "OE"
title: "USV-Tracker: A Novel USV Tracking System for Surface Investigation with Limited Resources"
title_zh: "USV-Tracker：面向有限资源水面探测任务的新型无人艇跟踪系统"
permalink: /publications/2024-09-04-OE
excerpt: "USV-Tracker fuses camera, LiDAR, GPS and IMU data with an extended Kalman filter. A two-stage planner keeps the target in view around obstacles."
excerpt_zh: "USV-Tracker 用扩展卡尔曼滤波融合相机、激光雷达、GPS 和 IMU 数据，再通过两阶段路径规划绕开遮挡，保持目标可见。"
date: 2024-09-04
venue: "Ocean Engineering"
venue_zh: "Ocean Engineering"
paperurl: "https://www.sciencedirect.com/science/article/abs/pii/S0029801824025344"
citation: "Huang, T.*, Xue, Y.*, Xue, Z., Zhang, Z., Miao, Z., & Liu, Y. (2024). USV-Tracker: A novel USV tracking system for surface investigation with limited resources. Ocean Engineering, 312, 119196."
---

{% include content-figure.html src="../files/USV_Tracker.jpeg" alt="USV-Tracker task description" caption_en="<strong>Figure.</strong> USV-Tracker task description. The blue line represents the predicted trajectory of the target, while the red line indicates the planned path of the USV, both incorporating obstacle avoidance and FOV constraints. (a) shows the physical tracking system, (b) the obstacle map for path planning, and (c) a diagram of dynamic target tracking with camera-FOV control." caption_zh="<strong>图示。</strong> USV-Tracker 任务说明。蓝线表示目标预测轨迹，红线表示无人艇规划路径，两者都考虑了避障策略和视场约束。(a) 为实际跟踪系统，(b) 为路径规划所使用的障碍物地图，(c) 展示了无人艇动态跟踪目标并同时调节相机视场的示意图。" %}

<h3 class="publication-section-heading">{% include i18n-text.html en="Abstract" zh="摘要" %}</h3>
<div class="lang-en">
  <p>This paper introduces USV-Tracker, a tracking system for Unmanned Surface Vehicles (USVs) designed for surface investigation and target tracking. The system addresses perception robustness, tracking concealment, and planning efficiency. The work includes: (1) a multi-sensor fusion framework using an Extended Kalman Filter (EKF) for target detection and positioning with cameras, LiDAR, GPS, and IMU sensors; (2) a two-stage path-planning algorithm that generates occlusion-avoidance trajectories and uses a virtual elastic-force constraint to maintain relative positioning, with additional FOV orientation constraints in dense obstacle environments; and (3) a visibility-aware control strategy that maintains target observability through EKF-based trajectory prediction. Gazebo simulations and physical experiments evaluate the system under representative scenarios. The computational workload runs on a constrained on-board computer.</p>
</div>

<div class="lang-zh">
  <p>本文提出 USV-Tracker，一种面向水面探测与目标跟踪任务的无人艇跟踪系统。系统围绕感知鲁棒性、跟踪隐蔽性与规划效率展开。本文内容包括：1）构建基于扩展卡尔曼滤波（EKF）的多传感器融合框架，将相机、激光雷达、GPS 与 IMU 信息联合用于目标检测与定位；2）提出两阶段路径规划算法，生成避遮挡轨迹，并通过虚拟弹性力约束保持相对位置，在稠密障碍环境中结合视场朝向约束维持目标观测；3）提出基于可见性约束的控制策略，通过 EKF 轨迹预测保持目标可观测性。Gazebo 仿真与实体实验用于评估系统在代表性场景中的表现；系统计算负载可在受限船载计算平台上运行。</p>
</div>

<h3 class="publication-section-heading">{% include i18n-text.html en="Video" zh="视频" %}</h3>
{% include content-media.html kind="video" src="../files/USV_Tracker.mp4" frame_class="publication-embed" kind_class="publication-embed--video" kicker_en="Physical experimental results." kicker_zh="实体实验结果。" %}

<p>{% include i18n-text.html en="<a href='https://mp.weixin.qq.com/s/Jzc4618i-InVGQvX5f7_DA'>WeChat article (Chinese)</a>" zh="<a href='https://mp.weixin.qq.com/s/Jzc4618i-InVGQvX5f7_DA'>微信公众号转载文章</a>" %}</p>

{% include content-media.html kind="pdf" src="../files/USV-Tracker.pdf" shell_class="publication-pdf-shell document-viewer-shell" frame_class="publication-embed" kind_class="publication-embed--pdf" title_en="USV-Tracker PDF preview" title_zh="USV-Tracker 论文 PDF 预览" open_href="../files/USV-Tracker.pdf" open_label_en="Open PDF" open_label_zh="打开 PDF" secondary_href="https://drive.google.com/file/d/1G-KOLDakS9qN_-OSj-hvJ7J1RDQqpKeg/preview" secondary_label_en="Google Drive" secondary_label_zh="Google Drive" %}
