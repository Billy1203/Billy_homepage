---
slug: "IROS"
title: "Adaptive Large-scale Novel View Image Synthesis for Autonomous Driving Datasets"
title_zh: "面向自动驾驶数据集的自适应大规模新视角图像合成"
permalink: /publication/2025-06-22-IROS
excerpt: "Depth refinement and moving-object removal improve the 3D surfel model. Rendering then adapts each surfel’s geometry to the target viewpoint."
excerpt_zh: "先优化深度、去除动态物体，重建三维面元（surfel）模型。渲染时再根据目标视角调整面元几何。"
date: 2025-06-22
venue: "IEEE IROS"
venue_zh: "IEEE IROS"
---

{% include content-figure.html class="content-figure content-figure--narrow" src="../files/Surfel_figure1.jpeg" alt="Adaptive surfel mapping illustration" caption_en="<strong>Figure.</strong> Illustration of novel-view image synthesis for static traffic scenes and the three major technical challenges. Source images are collected along the source path, while users specify the target views. These challenges can cause artifacts and missing backgrounds in synthesized images." caption_zh="<strong>图示。</strong> 静态交通场景新视角图像合成示意，以及其中三项主要技术挑战。源图像由车辆沿原始路径采集，目标视角由用户指定，这些挑战会在合成图像中带来伪影和背景缺失问题。" %}

<h3 class="publication-section-heading">{% include i18n-text.html en="Abstract" zh="摘要" %}</h3>
<div class="lang-en">
  <p>Novel view image synthesis for outdoor scenes is affected by inaccurate depth measurements, moving objects, and wide-angle rendering. This paper proposes an adaptive novel-view image synthesis pipeline for large-scale traffic scenes. The pipeline includes three components: 1) 3D surfel-model reconstruction methods with depth refinement and moving-object removal; 2) a self-adaptive rendering scheme for different novel views through surfel-geometry adjustment; and 3) a hyper-parameter tuning scheme based on image-quality evaluation for surfel-model construction and adaptation. Removed backgrounds and other occluded regions within the 3D scene geometry are further inpainted using a Generative Adversarial Network (GAN). The KITTI dataset and CARLA simulator are used for evaluation. Experimental results compare the proposed pipeline with existing approaches in computational efficiency and synthesized-image quality.</p>
</div>

<div class="lang-zh">
  <p>面向室外场景的新视角图像合成受到深度测量不准确、动态物体干扰以及广角渲染失真等问题的影响。本文提出一种自适应新视角图像合成流程，用于大规模交通场景。该流程包括三个部分：1）结合深度优化与动态目标去除的三维 surfel 模型重建方法；2）面向不同目标视角的自适应渲染机制，通过调整 surfel 几何属性来适配新视角；3）基于图像质量评估的超参数调优流程，用于 surfel 模型构建与自适应。对于三维几何模型中因遮挡和动态目标移除而缺失的背景区域，进一步使用生成对抗网络（GAN）进行修复。本文在 KITTI 数据集和 CARLA 仿真平台上进行评估，并从计算效率和合成图像质量两个方面与现有方法进行比较。</p>
</div>

<h3 class="publication-section-heading">{% include i18n-text.html en="Video" zh="视频" %}</h3>
{% include content-media.html kind="video" src="../files/adaptiveSurfelMapping.mp4" %}
