import { Card, Statistic, Table, Tag, Spin, Alert, Row, Col, Divider } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { 
  DollarOutlined,
  RiseOutlined,
  FallOutlined
} from '@ant-design/icons';
import { getFuturesAnalytics } from '@/services/api';
import './FuturesPositions.css';

interface PositionData {
  symbol: string;
  netPosition: number;
  netValue: number;
  pnl: number;
  price: number;
  leverage: number;
}

interface AnalyticsData {
  success: boolean;
  totalBalance: number;
  totalPnl: number;
  marginBalance: number;
  positionValue: number;
  availableBalance: number;
  marginRatio: number;
  liquidationDistance: number;
  positionCount: number;
  positions: PositionData[];
  error?: string;
}

function FuturesPositions() {
  const { data, isLoading, error } = useQuery<AnalyticsData>({
    queryKey: ['futuresAnalytics'],
    queryFn: getFuturesAnalytics,
    refetchInterval: 5000, // 每5秒更新
  });

  if (isLoading) {
    return (
      <div className="futures-section">
        <h2 className="section-title">📊 合约持仓监控</h2>
        <div style={{ textAlign: 'center', padding: '60px', background: '#fff', borderRadius: '8px' }}>
          <Spin size="large" />
          <p style={{ marginTop: '16px', color: '#999' }}>加载持仓数据中...</p>
        </div>
      </div>
    );
  }

  if (error || !data?.success) {
    return (
      <div className="futures-section">
        <h2 className="section-title">📊 合约持仓监控</h2>
        <Alert
          message="加载失败"
          description={data?.error || '无法获取合约数据，请检查币安API配置'}
          type="error"
          showIcon
          style={{ marginBottom: '24px' }}
        />
      </div>
    );
  }

  // 安全地格式化数字
  const formatNumber = (value: number | null | undefined, decimals: number = 2): string => {
    if (value === null || value === undefined || isNaN(value)) {
      return '0.00';
    }
    return value.toFixed(decimals);
  };

  const formatCurrency = (value: number | null | undefined): string => {
    if (value === null || value === undefined || isNaN(value)) {
      return '$0.00';
    }
    return `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const columns = [
    {
      title: '币种',
      dataIndex: 'symbol',
      key: 'symbol',
      width: 100,
      fixed: 'left' as const,
      render: (text: string) => (
        <span style={{ fontWeight: 'bold', fontSize: '14px', color: '#1890ff' }}>
          {text.replace('USDT', '')}
        </span>
      ),
    },
    {
      title: '持仓方向',
      dataIndex: 'netPosition',
      key: 'direction',
      width: 120,
      render: (value: number) => {
        const safeValue = value || 0;
        if (safeValue > 0) {
          return <Tag color="success" icon={<RiseOutlined />} style={{ fontSize: '13px' }}>做多</Tag>;
        } else if (safeValue < 0) {
          return <Tag color="error" icon={<FallOutlined />} style={{ fontSize: '13px' }}>做空</Tag>;
        } else {
          return <Tag color="default">已抵消</Tag>;
        }
      },
    },
    {
      title: '净持仓量',
      dataIndex: 'netPosition',
      key: 'netPosition',
      width: 150,
      render: (value: number) => {
        const safeValue = value || 0;
        return (
          <span style={{ fontWeight: 500, color: safeValue >= 0 ? '#52c41a' : '#ff4d4f' }}>
            {safeValue >= 0 ? '+' : ''}{formatNumber(safeValue, 4)}
          </span>
        );
      },
    },
    {
      title: '持仓价值 (USDT)',
      dataIndex: 'netValue',
      key: 'netValue',
      width: 180,
      render: (value: number) => {
        const safeValue = value || 0;
        return (
          <span style={{ fontWeight: 600, color: safeValue >= 0 ? '#1890ff' : '#ff4d4f', fontSize: '14px' }}>
            {safeValue >= 0 ? '' : '-'}{formatCurrency(Math.abs(safeValue))}
          </span>
        );
      },
      sorter: (a: PositionData, b: PositionData) => (b.netValue || 0) - (a.netValue || 0),
    },
    {
      title: '当前价格 (USDT)',
      dataIndex: 'price',
      key: 'price',
      width: 150,
      render: (value: number) => {
        const safeValue = value || 0;
        if (safeValue === 0) {
          return <span style={{ color: '#999', fontStyle: 'italic' }}>加载中...</span>;
        }
        return <span style={{ color: '#666', fontWeight: 500 }}>{formatCurrency(safeValue)}</span>;
      },
    },
    {
      title: '杠杆倍数',
      dataIndex: 'leverage',
      key: 'leverage',
      width: 100,
      render: (value: number) => {
        const safeValue = value || 1;
        return (
          <Tag color={safeValue >= 20 ? 'red' : safeValue >= 10 ? 'orange' : 'blue'} style={{ fontSize: '13px' }}>
            {safeValue}x
          </Tag>
        );
      },
    },
    {
      title: '未实现盈亏 (USDT)',
      dataIndex: 'pnl',
      key: 'pnl',
      width: 180,
      render: (value: number) => {
        const safeValue = value || 0;
        return (
          <span
            style={{
              fontWeight: 'bold',
              fontSize: '14px',
              color: safeValue >= 0 ? '#52c41a' : '#ff4d4f',
            }}
          >
            {safeValue >= 0 ? '+' : ''}{formatCurrency(safeValue)}
          </span>
        );
      },
      sorter: (a: PositionData, b: PositionData) => (b.pnl || 0) - (a.pnl || 0),
    },
  ];

  // 移除距离强平模块

  return (
    <div className="futures-section" style={{ marginBottom: '32px' }}>
      {/* 标题区域 */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        marginBottom: '20px',
        paddingBottom: '12px',
        borderBottom: '2px solid #f0f0f0'
      }}>
        <h2 style={{ 
          fontSize: '20px', 
          fontWeight: 'bold', 
          margin: 0,
          color: '#262626'
        }}>
          📊 合约持仓监控
        </h2>
        <Tag color="blue" style={{ marginLeft: '12px', fontSize: '13px' }}>
          {data.positionCount || 0} 个持仓
        </Tag>
      </div>

      {/* 顶部核心指标 */}
      <Row gutter={16} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card className="stat-mini-card">
            <Statistic
              title={<span style={{ fontSize: '13px', color: '#666' }}>总余额</span>}
              value={data.totalBalance || 0}
              precision={2}
              prefix="$"
              valueStyle={{ color: '#1890ff', fontSize: '20px', fontWeight: 'bold' }}
            />
          </Card>
        </Col>
        
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card className="stat-mini-card">
            <Statistic
              title={<span style={{ fontSize: '13px', color: '#666' }}>总持仓价值</span>}
              value={data.positionValue || 0}
              precision={2}
              prefix="$"
              valueStyle={{ color: '#722ed1', fontSize: '20px', fontWeight: 'bold' }}
              suffix={<DollarOutlined style={{ fontSize: '16px' }} />}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8} lg={6}>
          <Card className="stat-mini-card">
            <Statistic
              title={<span style={{ fontSize: '13px', color: '#666' }}>未实现盈亏</span>}
              value={Math.abs(data.totalPnl || 0)}
              precision={2}
              prefix={(data.totalPnl || 0) >= 0 ? '+$' : '-$'}
              valueStyle={{
                color: (data.totalPnl || 0) >= 0 ? '#52c41a' : '#ff4d4f',
                fontSize: '20px',
                fontWeight: 'bold'
              }}
            />
          </Card>
        </Col>

        {/* 距离强平已移除 */}
      </Row>

      <Divider style={{ margin: '16px 0' }} />

      {/* 次要指标 */}
      <Row gutter={[16, 16]} style={{ marginBottom: '20px' }}>
        <Col span={8}>
          <div className="info-item">
            <span className="info-label">保证金余额:</span>
            <span className="info-value">{formatCurrency(data.marginBalance)}</span>
          </div>
        </Col>
        <Col span={8}>
          <div className="info-item">
            <span className="info-label">可用余额:</span>
            <span className="info-value" style={{ color: '#52c41a' }}>
              {formatCurrency(data.availableBalance)}
            </span>
          </div>
        </Col>
        <Col span={8}>
          <div className="info-item">
            <span className="info-label">保证金率:</span>
            <span className="info-value">{formatNumber(data.marginRatio)}%</span>
          </div>
        </Col>
      </Row>

      <Divider style={{ margin: '16px 0' }} />

      {/* 持仓列表 */}
      <div className="positions-table">
        <h3 style={{ 
          marginBottom: '16px', 
          fontSize: '16px', 
          fontWeight: 'bold',
          color: '#262626'
        }}>
          持仓明细
        </h3>
        <Table
          columns={columns}
          dataSource={data.positions || []}
          rowKey="symbol"
          pagination={false}
          scroll={{ x: 'max-content' }}
          size="middle"
          bordered
          className="positions-table-content"
        />
      </div>
    </div>
  );
}

export default FuturesPositions;
