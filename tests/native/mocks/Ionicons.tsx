import { View } from 'react-native';

const Ionicons = ({ name }: { name: string }) => <View testID={`icon-${name}`} />;

export default Ionicons;
