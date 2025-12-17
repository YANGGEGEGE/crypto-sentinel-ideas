import { Layout, Card, Statistic, Button, Space, message, Tag } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { getHealth, getMonitorStatus, sendTestAlert, HealthData, MonitorStatus } from '@/services/api';
import FuturesPositions from '@/components/FuturesPositions';
import './index.css';

const { Content } = Layout;

function Dashboard() {
  const [messageApi, contextHolder] = message.useMessage();

  // 获取健康状态
  const { data: healthData } = useQuery<HealthData>({
    queryKey: ['health'],
    queryFn: () => getHealth(),
    refetchInterval: 5000,
  });

  // 获取监控状态
  const { data: monitorStatus } = useQuery<MonitorStatus>({
    queryKey: ['monitorStatus'],
    queryFn: () => getMonitorStatus(),
    refetchInterval: 2000,
  });

  // 发送测试通知
  const handleTestAlert = async () => {
    try {
      messageApi.loading('发送测试通知中...', 0);
      await sendTestAlert('这是来自Crypto Sentinel的测试通知 🚀');
      messageApi.destroy();
      messageApi.success('测试通知已发送！请检查你的iPhone');
    } catch (error) {
      messageApi.destroy();
      messageApi.error('发送失败，请检查Bark配置');
    }
  };

  return (
    <>
      {contextHolder}
      <div className="dashboard-page">
        <Content className="dashboard-content">
          <div className="main-content">
            {/* 系统状态卡片 */}
            <div className="top-cards">
              <Card title="🎯 系统状态" className="status-card" extra={
                <Tag color={healthData?.status === 'ok' ? 'success' : 'error'}>
                  {healthData?.status === 'ok' ? '正常' : '异常'}
                </Tag>
              }>
                <Space size="large" wrap>
                  <Statistic
                    title="运行状态"
                    value={monitorStatus?.isMonitoring ? '监控中' : '已停止'}
                    valueStyle={{ 
                      color: monitorStatus?.isMonitoring ? '#3f8600' : '#cf1322' 
                    }}
                  />
                  <Statistic
                    title="监控币种"
                    value={monitorStatus?.connectedSymbols?.length || 0}
                    suffix="个"
                  />
                  <Statistic
                    title="运行时间"
                    value={Math.floor((healthData?.uptime || 0) / 60)}
                    suffix="分钟"
                  />
                </Space>
              </Card>
            </div>

            {/* 合约持仓监控 - 独立全宽显示 */}
            <div className="futures-container">
              <FuturesPositions />
            </div>

            {/* 底部卡片网格 */}
            <div className="content-wrapper">
            {/* 功能测试卡片 */}
            <Card title="🧪 功能测试" className="test-card">
              <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                <div className="test-item">
                  <h3>📱 iPhone推送测试</h3>
                  <p>点击按钮测试Bark推送到你的iPhone</p>
                  <Button 
                    type="primary" 
                    icon={<BellOutlined />}
                    onClick={handleTestAlert}
                    size="large"
                  >
                    发送测试通知
                  </Button>
                </div>

                <div className="test-item">
                  <h3>📊 实时监控</h3>
                  <p>
                    当前监控: <strong>{monitorStatus?.connectedSymbols?.join(', ') || '无'}</strong>
                  </p>
                  <p className="test-hint">
                    💡 提示: 当价格1分钟内波动超过10%，系统会自动发送告警到你的iPhone
                  </p>
                </div>
              </Space>
            </Card>

            {/* 快速开始提示 */}
            <Card title="🚀 快速开始" className="guide-card">
              <ol className="guide-list">
                <li>
                  <strong>配置Bark Key:</strong> 在 <code>apps/backend/.env</code> 文件中设置你的 BARK_KEY
                </li>
                <li>
                  <strong>测试推送:</strong> 点击上方"发送测试通知"按钮，检查iPhone是否收到通知
                </li>
                <li>
                  <strong>实时监控:</strong> 系统已自动开始监控BTC价格，波动{'>'} 10%时会自动告警
                </li>
                <li>
                  <strong>下一步:</strong> 添加更多币种、配置AI分析、启用新闻爬虫...
                </li>
              </ol>
            </Card>
            </div>
          </div>
        </Content>
      </div>
    </>
  );
}

export default Dashboard;

