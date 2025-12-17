import { Layout, Menu } from 'antd';
import { HomeOutlined, BulbOutlined } from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { RocketOutlined } from '@ant-design/icons';
import './MainLayout.css';

const { Header, Content, Footer } = Layout;

function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      key: '/',
      icon: <HomeOutlined />,
      label: '首页',
    },
    {
      key: '/ideas',
      icon: <BulbOutlined />,
      label: '想法',
    },
  ];

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  return (
    <Layout className="main-layout">
      <Header className="main-header">
        <div className="header-content">
          <div className="header-left">
            <RocketOutlined style={{ fontSize: '24px', marginRight: '12px' }} />
            <h1>Crypto Sentinel</h1>
          </div>
          {/* 桌面端顶部导航 */}
          <Menu
            className="desktop-nav"
            mode="horizontal"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={handleMenuClick}
          />
        </div>
      </Header>

      <Content className="main-content">
        <Outlet />
      </Content>

      {/* 移动端底部导航栏 */}
      <Footer className="mobile-nav">
        <Menu
          mode="horizontal"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
          className="bottom-menu"
        />
      </Footer>
    </Layout>
  );
}

export default MainLayout;
